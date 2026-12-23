import { AwsClient } from "aws4fetch";
import { id, isUuid, sql } from "./db";

/**
 * Penyimpanan berkas unggahan.
 * - Jika S3_ENDPOINT, S3_BUCKET, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY diisi: berkas baru disimpan di penyimpanan
 *   objek yang kompatibel S3 (Cloudflare R2, AWS S3, MinIO). Bucket harus PRIVAT. Unduhan tetap lewat /api/berkas
 *   sehingga hak akses diperiksa aplikasi.
 * - Jika tidak: berkas disimpan di tabel `berkas` (kolom bytea).
 * Tabel `berkas` selalu menyimpan metadata, dan kolom `storage` menunjukkan lokasi tiap berkas ('db' atau 's3').
 */
type Cfg = { endpoint: string; bucket: string; client: AwsClient };
let cached: Cfg | null | undefined;
function cfg(): Cfg | null {
  if (cached !== undefined) return cached;
  const e = process.env;
  cached = e.S3_ENDPOINT && e.S3_BUCKET && e.S3_ACCESS_KEY_ID && e.S3_SECRET_ACCESS_KEY
    ? {
        endpoint: e.S3_ENDPOINT.replace(/\/+$/, ""), bucket: e.S3_BUCKET,
        client: new AwsClient({ accessKeyId: e.S3_ACCESS_KEY_ID, secretAccessKey: e.S3_SECRET_ACCESS_KEY, service: "s3", region: e.S3_REGION || "auto" }),
      }
    : null;
  return cached;
}
export const objectStorageReady = () => cfg() !== null;
const objUrl = (c: Cfg, key: string) => `${c.endpoint}/${c.bucket}/${key}`;

/** Tanda tangani permintaan dengan aws4fetch, lalu kirim dengan fetch biasa (cache dimatikan) agar Content-Length terkirim. */
async function s3(c: Cfg, key: string, method: "PUT" | "GET" | "DELETE" | "HEAD", body?: Uint8Array) {
  const url = objUrl(c, key);
  const headers: Record<string, string> = body ? { "Content-Type": "application/octet-stream" } : {};
  const signed = await c.client.sign(url, { method, headers, body: body as BodyInit | undefined });
  return fetch(signed.url, { method, headers: signed.headers, body: body as BodyInit | undefined, cache: "no-store" });
}
async function s3Put(c: Cfg, key: string, body: Buffer) {
  const r = await s3(c, key, "PUT", new Uint8Array(body));
  if (!r.ok) throw new Error(`Penyimpanan objek menolak unggahan (kode ${r.status})`);
}

export async function putFile(fid: string, name: string, data: Buffer) {
  const c = cfg();
  const at = new Date().toISOString();
  if (c) {
    await s3Put(c, fid, data);
    await sql("INSERT INTO berkas(id,name,data,at,storage,size) VALUES($1,$2,NULL,$3,'s3',$4)", [fid, name, at, data.length]);
  } else {
    await sql("INSERT INTO berkas(id,name,data,at,storage,size) VALUES($1,$2,decode($3,'base64'),$4,'db',$5)", [fid, name, data.toString("base64"), at, data.length]);
  }
}

export async function readFile(fid: string): Promise<{ name: string; body: BodyInit } | null> {
  const [f] = await sql<{ name: string; storage: string; b: string | null }>(
    "SELECT name, storage, CASE WHEN storage = 'db' THEN encode(data, 'base64') END AS b FROM berkas WHERE id = $1", [fid]);
  if (!f) return null;
  if (f.storage === "db") return { name: f.name, body: new Uint8Array(Buffer.from(f.b ?? "", "base64")) };
  const c = cfg();
  if (!c) throw new Error("Berkas ini ada di penyimpanan objek, tetapi variabel S3_* belum diisi");
  const r = await s3(c, fid, "GET");
  return r.ok && r.body ? { name: f.name, body: r.body } : null;
}

/** Hapus berkas yang tidak dirujuk lagi. Berkas yang baru diunggah (masa tenggang) dibiarkan. */
export async function removeUnused(): Promise<number> {
  const grace = Number(process.env.FILE_GRACE_MS ?? 36e5);
  const gone = await sql<{ id: string; storage: string }>(
    `DELETE FROM berkas WHERE at < $1 AND id NOT IN (
       SELECT file_id FROM materi WHERE file_id IS NOT NULL UNION SELECT file_id FROM tugas WHERE file_id IS NOT NULL UNION SELECT file_id FROM kumpul WHERE file_id IS NOT NULL)
     RETURNING id, storage`, [new Date(Date.now() - grace).toISOString()]);
  const c = cfg();
  if (c) await Promise.allSettled(gone.filter((g) => g.storage === "s3").map((g) => s3(c, g.id, "DELETE")));
  return gone.length;
}

/** Pindahkan sejumlah berkas dari database ke penyimpanan objek. Mengembalikan jumlah yang berhasil. */
export async function moveToObjectStorage(limit = 10): Promise<number> {
  const c = cfg();
  if (!c) throw new Error("Penyimpanan objek belum dikonfigurasi");
  const rows = await sql<{ id: string; b: string }>("SELECT id, encode(data, 'base64') AS b FROM berkas WHERE storage = 'db' AND data IS NOT NULL ORDER BY at LIMIT $1", [limit]);
  let n = 0;
  for (const r of rows) {
    const buf = Buffer.from(r.b, "base64");
    await s3Put(c, r.id, buf);
    await sql("UPDATE berkas SET storage = 's3', data = NULL, size = COALESCE(size, $2) WHERE id = $1 AND storage = 'db'", [r.id, buf.length]);
    n++;
  }
  return n;
}

export async function storageStats() {
  return sql<{ storage: string; n: number; bytes: number }>(
    "SELECT storage, count(*)::int AS n, coalesce(sum(coalesce(size, octet_length(data))), 0)::float8 AS bytes FROM berkas GROUP BY storage");
}

/* ---------- unggahan langsung dari browser (hanya bila penyimpanan objek aktif) ---------- */
export const SERVER_MAX_BYTES = 4 * 1024 * 1024; // batas unggahan lewat server (Vercel membatasi sekitar 4,5 MB)
const MB = 1024 * 1024;
export const maxUploadBytes = () => (Number(process.env.MAX_UPLOAD_MB) || 25) * MB;
export function uploadInfo() {
  return cfg() ? { direct: true, maxMb: Math.round(maxUploadBytes() / MB) } : { direct: false, maxMb: SERVER_MAX_BYTES / MB };
}

/** Siapkan URL unggahan sementara (15 menit) untuk satu berkas. Baris `berkas` dibuat dulu dengan pemilik, lalu "diklaim" saat formulir dikirim. */
export async function presignUpload(owner: string, name: string, size: number) {
  const c = cfg();
  if (!c) throw new Error("Unggahan langsung tidak aktif");
  if (!Number.isFinite(size) || size <= 0 || size > maxUploadBytes()) throw new Error(`Ukuran berkas harus di antara 1 byte dan ${Math.round(maxUploadBytes() / MB)} MB`);
  const [n] = await sql<{ n: number }>("SELECT count(*)::int AS n FROM berkas WHERE owner = $1 AND at > $2", [owner, new Date(Date.now() - 36e5).toISOString()]);
  if (n.n >= 30) throw new Error("Terlalu banyak unggahan dalam satu jam. Coba lagi nanti.");
  const fid = id();
  await sql("INSERT INTO berkas(id,name,data,at,storage,size,owner) VALUES($1,$2,NULL,$3,'s3',$4,$5)", [fid, name.slice(0, 120) || "berkas", new Date().toISOString(), size, owner]);
  const url = new URL(objUrl(c, fid));
  url.searchParams.set("X-Amz-Expires", "900");
  const signed = await c.client.sign(url.toString(), { method: "PUT", aws: { signQuery: true } });
  return { id: fid, url: signed.url };
}

/** Pastikan berkas milik pengguna ini, belum dipakai, sudah terunggah, dan ukurannya wajar. */
export async function claimUpload(fid: string, owner: string): Promise<{ file: string; fileName: string }> {
  const c = cfg();
  if (!c || !isUuid(fid)) throw new Error("Berkas tidak valid");
  const [row] = await sql<{ name: string; owner: string | null; used: boolean }>(
    `SELECT name, owner, (EXISTS(SELECT 1 FROM materi WHERE file_id = $1) OR EXISTS(SELECT 1 FROM tugas WHERE file_id = $1) OR EXISTS(SELECT 1 FROM kumpul WHERE file_id = $1)) AS used
     FROM berkas WHERE id = $1 AND storage = 's3'`, [fid]);
  if (!row || row.owner !== owner || row.used) throw new Error("Berkas tidak valid");
  const head = await s3(c, fid, "HEAD");
  if (!head.ok) throw new Error("Berkas belum selesai diunggah");
  const len = Number(head.headers.get("content-length"));
  if (!(len > 0) || len > maxUploadBytes()) {
    await Promise.allSettled([s3(c, fid, "DELETE"), sql("DELETE FROM berkas WHERE id = $1", [fid])]);
    throw new Error("Ukuran berkas melebihi batas");
  }
  await sql("UPDATE berkas SET size = $2 WHERE id = $1", [fid, len]);
  return { file: fid, fileName: row.name };
}
