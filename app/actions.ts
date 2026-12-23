"use server";
import { randomBytes } from "node:crypto";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { STATUSES, Status, User, hashPassword, id, isUuid, sql, verifyPassword } from "@/lib/db";
import { endSession, requireUser, startSession } from "@/lib/auth";
import { slugify, today } from "@/lib/format";
import { SERVER_MAX_BYTES, claimUpload, moveToObjectStorage, putFile, removeUnused } from "@/lib/storage";

const s = (fd: FormData, k: string, max = 2000) => String(fd.get(k) ?? "").trim().slice(0, max);
const uid = (fd: FormData, k: string) => { const v = s(fd, k, 40); if (!isUuid(v)) throw new Error("ID tidak valid"); return v; };
const MAX_FILE = SERVER_MAX_BYTES;

async function saveFile(f: FormDataEntryValue | null): Promise<{ file: string | null; fileName: string | null }> {
  if (!(f instanceof File) || f.size === 0) return { file: null, fileName: null };
  if (f.size > MAX_FILE) throw new Error("Berkas maksimal 4 MB");
  const fid = id();
  await putFile(fid, f.name.slice(0, 120), Buffer.from(await f.arrayBuffer()));
  return { file: fid, fileName: f.name.slice(0, 120) };
}
const gcFiles = removeUnused;
/** Berkas dari unggahan langsung (berkasId) atau, bila tidak aktif, dari kiriman formulir biasa. */
async function takeFile(fd: FormData, owner: string): Promise<{ file: string | null; fileName: string | null }> {
  const pre = s(fd, "berkasId", 40);
  return pre ? claimUpload(pre, owner) : saveFile(fd.get("berkas"));
}
async function owned(u: User, kelasId: string) {
  const r = await sql("SELECT id FROM kelas WHERE id = $1 AND ($2::boolean OR teacher_id = $3)", [kelasId, u.role === "admin", u.id]);
  if (!r.length) throw new Error("Tidak berwenang");
}

/* ---------- auth ---------- */
const tries = new Map<string, { n: number; t: number }>();
export async function login(fd: FormData) {
  const username = s(fd, "username", 60).toLowerCase();
  const next = s(fd, "next", 200);
  const now = Date.now();
  const e = tries.get(username);
  const live = e && now - e.t < 9e5 ? e : undefined;
  if (live && live.n >= 5) redirect("/masuk?e=lock");
  const [u] = await sql<User>("SELECT id, name, username, hash, role FROM users WHERE username = $1", [username]);
  if (!u || !verifyPassword(String(fd.get("password") ?? ""), u.hash)) {
    tries.set(username, { n: (live?.n ?? 0) + 1, t: now });
    redirect("/masuk?e=1");
  }
  tries.delete(username);
  await startSession(u.id);
  redirect(next.startsWith("/") && !next.startsWith("//") ? next : "/");
}
export async function logout() { await endSession(); redirect("/"); }

/* ---------- berita (admin) ---------- */
export async function simpanBerita(fd: FormData) {
  await requireUser(["admin"], "/admin/berita");
  const title = s(fd, "title", 160);
  if (!title) redirect("/admin/berita");
  const v = [title, s(fd, "tag", 30) || "Berita", s(fd, "excerpt", 300), s(fd, "body", 20000), s(fd, "date", 10) || today(), fd.get("published") === "on"];
  const bid = s(fd, "id", 40);
  if (isUuid(bid)) await sql("UPDATE berita SET title=$2, tag=$3, excerpt=$4, body=$5, date=$6, published=$7 WHERE id=$1", [bid, ...v]);
  else await sql("INSERT INTO berita(id,slug,title,tag,excerpt,body,date,published) VALUES($1,$2,$3,$4,$5,$6,$7,$8)", [id(), `${slugify(title)}-${id().slice(0, 6)}`, ...v]);
  revalidatePath("/"); revalidatePath("/berita");
  redirect("/admin/berita");
}
export async function hapusBerita(fd: FormData) {
  await requireUser(["admin"], "/admin/berita");
  await sql("DELETE FROM berita WHERE id = $1", [uid(fd, "id")]);
  revalidatePath("/"); revalidatePath("/berita"); revalidatePath("/admin/berita");
}

/* ---------- pengguna dan kelas (admin) ---------- */
export async function tambahUser(fd: FormData) {
  await requireUser(["admin"], "/admin/pengguna");
  const role = s(fd, "role");
  const username = s(fd, "username", 40).toLowerCase().replace(/[^a-z0-9._-]/g, "");
  const name = s(fd, "name", 80);
  const pw = String(fd.get("password") ?? "");
  if (!["admin", "guru", "siswa"].includes(role) || !username || !name || pw.length < 8) redirect("/admin/pengguna?e=1");
  const r = await sql("INSERT INTO users(id,name,username,hash,role) VALUES($1,$2,$3,$4,$5) ON CONFLICT (username) DO NOTHING RETURNING id", [id(), name, username, hashPassword(pw), role]);
  redirect(r.length ? "/admin/pengguna" : "/admin/pengguna?e=2");
}
export async function resetPassword(fd: FormData) {
  await requireUser(["admin"], "/admin/pengguna");
  const pw = String(fd.get("password") ?? "");
  if (pw.length < 8) redirect("/admin/pengguna?e=1");
  await sql("UPDATE users SET hash = $2 WHERE id = $1", [uid(fd, "id"), hashPassword(pw)]);
  redirect("/admin/pengguna?ok=1");
}
export async function hapusUser(fd: FormData) {
  const me = await requireUser(["admin"], "/admin/pengguna");
  const u = uid(fd, "id");
  if (u === me.id) redirect("/admin/pengguna?e=3");
  await sql("DELETE FROM users WHERE id = $1", [u]);
  await gcFiles();
  revalidatePath("/admin/pengguna");
}
export async function buatKelas(fd: FormData) {
  await requireUser(["admin"], "/admin/kelas");
  const name = s(fd, "name", 80);
  if (!name) redirect("/admin/kelas");
  const t = s(fd, "teacherId", 40);
  await sql("INSERT INTO kelas(id,name,subject,teacher_id) VALUES($1,$2,$3,$4)", [id(), name, s(fd, "subject", 80), isUuid(t) ? t : null]);
  revalidatePath("/admin/kelas");
}
export async function ubahKelas(fd: FormData) {
  await requireUser(["admin"], "/admin/kelas");
  const kid = uid(fd, "id");
  const t = s(fd, "teacherId", 40);
  const siswa = fd.getAll("siswa").map(String).filter(isUuid);
  await sql("UPDATE kelas SET teacher_id = $2 WHERE id = $1", [kid, isUuid(t) ? t : null]);
  await sql("DELETE FROM kelas_siswa WHERE kelas_id = $1 AND user_id <> ALL($2::uuid[])", [kid, siswa]);
  await sql("INSERT INTO kelas_siswa(kelas_id,user_id) SELECT $1, u.id FROM users u WHERE u.role = 'siswa' AND u.id = ANY($2::uuid[]) ON CONFLICT DO NOTHING", [kid, siswa]);
  revalidatePath("/admin/kelas");
}
export async function hapusKelas(fd: FormData) {
  await requireUser(["admin"], "/admin/kelas");
  await sql("DELETE FROM kelas WHERE id = $1", [uid(fd, "id")]);
  await gcFiles();
  revalidatePath("/admin/kelas");
}

/* ---------- kelas: materi dan tugas ---------- */
export async function tambahMateri(fd: FormData) {
  const u = await requireUser(["guru", "admin"]);
  const kid = uid(fd, "kelasId");
  await owned(u, kid);
  const f = await takeFile(fd, u.id);
  await sql("INSERT INTO materi(id,kelas_id,title,body,file_id,file_name,at) VALUES($1,$2,$3,$4,$5,$6,$7)", [id(), kid, s(fd, "title", 160) || "Materi", s(fd, "body", 8000), f.file, f.fileName, new Date().toISOString()]);
  revalidatePath(`/kelas/${kid}`);
}
export async function tambahTugas(fd: FormData) {
  const u = await requireUser(["guru", "admin"]);
  const kid = uid(fd, "kelasId");
  await owned(u, kid);
  const f = await takeFile(fd, u.id);
  await sql("INSERT INTO tugas(id,kelas_id,title,body,kind,due,file_id,file_name,at) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9)", [id(), kid, s(fd, "title", 160) || "Tugas", s(fd, "body", 8000), s(fd, "kind", 20) || "Tugas", s(fd, "due", 10) || today(), f.file, f.fileName, new Date().toISOString()]);
  revalidatePath(`/kelas/${kid}`);
}
export async function hapusItemKelas(fd: FormData) {
  const u = await requireUser(["guru", "admin"]);
  const kid = uid(fd, "kelasId"), iid = uid(fd, "id");
  await owned(u, kid);
  await sql(s(fd, "tipe", 10) === "materi" ? "DELETE FROM materi WHERE id = $1 AND kelas_id = $2" : "DELETE FROM tugas WHERE id = $1 AND kelas_id = $2", [iid, kid]);
  await gcFiles();
  revalidatePath(`/kelas/${kid}`);
}
export async function kumpulkan(fd: FormData) {
  const u = await requireUser(["siswa"]);
  const tid = uid(fd, "tugasId");
  const [t] = await sql<{ kelas_id: string }>("SELECT t.kelas_id FROM tugas t JOIN kelas_siswa ks ON ks.kelas_id = t.kelas_id AND ks.user_id = $2 WHERE t.id = $1", [tid, u.id]);
  if (!t) throw new Error("Tidak berwenang");
  const f = await takeFile(fd, u.id);
  await sql(`INSERT INTO kumpul(id,tugas_id,student_id,text,file_id,file_name,at) VALUES($1,$2,$3,$4,$5,$6,$7)
    ON CONFLICT (tugas_id, student_id) DO UPDATE SET text = EXCLUDED.text, at = EXCLUDED.at,
      file_id = COALESCE(EXCLUDED.file_id, kumpul.file_id), file_name = COALESCE(EXCLUDED.file_name, kumpul.file_name), score = NULL, feedback = NULL`,
    [id(), tid, u.id, s(fd, "text", 8000), f.file, f.fileName, new Date().toISOString()]);
  await gcFiles();
  redirect(`/kelas/${t.kelas_id}/tugas/${tid}?ok=1`);
}
export async function nilai(fd: FormData) {
  const u = await requireUser(["guru", "admin"]);
  const [k] = await sql<{ kid: string; tid: string }>("SELECT t.kelas_id AS kid, t.id AS tid FROM kumpul k JOIN tugas t ON t.id = k.tugas_id WHERE k.id = $1", [uid(fd, "id")]);
  if (!k) throw new Error("Data tidak ada");
  await owned(u, k.kid);
  const raw = s(fd, "score", 6), n = Number(raw);
  await sql("UPDATE kumpul SET score = $2, feedback = $3 WHERE id = $1", [uid(fd, "id"), raw !== "" && Number.isFinite(n) ? Math.round(Math.min(100, Math.max(0, n))) : null, s(fd, "feedback", 1000)]);
  revalidatePath(`/kelas/${k.kid}/tugas/${k.tid}`);
}

/* ---------- presensi ---------- */
const ALPHA = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const newCode = () => Array.from(randomBytes(6), (b) => ALPHA[b % ALPHA.length]).join("");

export async function buatSesi(fd: FormData) {
  const u = await requireUser(["guru", "admin"], "/presensi");
  const kid = uid(fd, "kelasId");
  await owned(u, kid);
  const sid = id();
  await sql("INSERT INTO sesi(id,kelas_id,title,date,code,open,at) VALUES($1,$2,$3,$4,$5,true,$6)", [sid, kid, s(fd, "title", 120) || "Presensi", s(fd, "date", 10) || today(), newCode(), new Date().toISOString()]);
  redirect(`/presensi/${sid}`);
}
export async function bukaTutupSesi(fd: FormData) {
  const u = await requireUser(["guru", "admin"]);
  const sid = uid(fd, "sesiId");
  const [x] = await sql<{ kelas_id: string }>("SELECT kelas_id FROM sesi WHERE id = $1", [sid]);
  if (!x) throw new Error("Sesi tidak ada");
  await owned(u, x.kelas_id);
  await sql("UPDATE sesi SET open = NOT open, code = CASE WHEN open THEN code ELSE $2 END WHERE id = $1", [sid, newCode()]);
  revalidatePath(`/presensi/${sid}`);
}
export async function setHadir(fd: FormData) {
  const u = await requireUser(["guru", "admin"]);
  const sid = uid(fd, "sesiId"), stu = uid(fd, "studentId"), status = s(fd, "status") as Status;
  if (!STATUSES.includes(status)) throw new Error("Status tidak valid");
  const [x] = await sql<{ kelas_id: string }>("SELECT s.kelas_id FROM sesi s JOIN kelas_siswa ks ON ks.kelas_id = s.kelas_id AND ks.user_id = $2 WHERE s.id = $1", [sid, stu]);
  if (!x) throw new Error("Sesi atau siswa tidak valid");
  await owned(u, x.kelas_id);
  await sql(`INSERT INTO hadir(sesi_id,student_id,status,via,at) VALUES($1,$2,$3,'Manual',$4)
    ON CONFLICT (sesi_id, student_id) DO UPDATE SET status = EXCLUDED.status, via = 'Manual', at = EXCLUDED.at`, [sid, stu, status, new Date().toISOString()]);
  revalidatePath(`/presensi/${sid}`);
}
export async function absen(fd: FormData) {
  const u = await requireUser(["siswa"], "/presensi");
  const code = s(fd, "kode", 12).toUpperCase().replace(/\s/g, "");
  const via = s(fd, "via") === "QR" ? "QR" : "Kode";
  const ins = await sql(`WITH x AS (SELECT s.id FROM sesi s JOIN kelas_siswa ks ON ks.kelas_id = s.kelas_id AND ks.user_id = $2 WHERE s.open AND s.code = $1)
    INSERT INTO hadir(sesi_id,student_id,status,via,at) SELECT id, $2, 'Hadir', $3, $4 FROM x ON CONFLICT DO NOTHING RETURNING sesi_id`, [code, u.id, via, new Date().toISOString()]);
  if (ins.length) redirect("/presensi?ok=1");
  const ex = await sql("SELECT 1 FROM sesi s JOIN kelas_siswa ks ON ks.kelas_id = s.kelas_id AND ks.user_id = $2 WHERE s.open AND s.code = $1", [code, u.id]);
  redirect(ex.length ? "/presensi?dup=1" : "/presensi?err=1");
}

/* ---------- berkas (admin) ---------- */
export async function pindahBerkas() {
  await requireUser(["admin"], "/admin/berkas");
  let n = -1;
  try { n = await moveToObjectStorage(10); } catch { n = -1; }
  revalidatePath("/admin/berkas");
  redirect(n < 0 ? "/admin/berkas?e=1" : `/admin/berkas?pindah=${n}`);
}
