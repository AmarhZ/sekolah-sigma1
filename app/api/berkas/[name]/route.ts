import { getUser } from "@/lib/auth";
import { isUuid, sql } from "@/lib/db";

export async function GET(_: Request, { params }: { params: Promise<{ name: string }> }) {
  const u = await getUser();
  if (!u) return new Response("Masuk dulu", { status: 401 });
  const fid = (await params).name;
  if (!isUuid(fid)) return new Response("Tidak ditemukan", { status: 404 });
  // Akses: admin, guru kelas terkait, siswa anggota kelas (materi/tugas), atau pemilik pengumpulan.
  const [a] = await sql<{ teacher_id: string | null; member: boolean; owner: string | null }>(
    `SELECT k.teacher_id, EXISTS(SELECT 1 FROM kelas_siswa ks WHERE ks.kelas_id = k.id AND ks.user_id = $2) AS member, x.owner
     FROM (SELECT kelas_id, NULL::uuid AS owner FROM materi WHERE file_id = $1
           UNION ALL SELECT kelas_id, NULL::uuid FROM tugas WHERE file_id = $1
           UNION ALL SELECT t.kelas_id, kp.student_id FROM kumpul kp JOIN tugas t ON t.id = kp.tugas_id WHERE kp.file_id = $1) x
     JOIN kelas k ON k.id = x.kelas_id LIMIT 1`, [fid, u.id]);
  const allowed = !!a && (u.role === "admin" || a.teacher_id === u.id || (a.owner ? a.owner === u.id : a.member));
  if (!allowed) return new Response("Tidak ditemukan", { status: 404 });
  const [f] = await sql<{ name: string; b: string }>("SELECT name, encode(data, 'base64') AS b FROM berkas WHERE id = $1", [fid]);
  if (!f) return new Response("Tidak ditemukan", { status: 404 });
  return new Response(Buffer.from(f.b, "base64"), {
    headers: { "Content-Type": "application/octet-stream", "Content-Disposition": `attachment; filename="${f.name.replace(/[^\w.\- ]+/g, "_")}"`, "X-Content-Type-Options": "nosniff" },
  });
}
