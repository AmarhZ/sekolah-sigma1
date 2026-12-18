import { sql } from "./db";

export interface RekapRow { id: string; name: string; Hadir: number; Izin: number; Sakit: number; Alpa: number; kosong: number; pct: number }
export interface Rekap { total: number; sesi: { id: string; date: string; title: string }[]; rows: RekapRow[]; cell: Record<string, string> }

const D = /^\d{4}-\d{2}-\d{2}$/;
export const okDate = (v: string | undefined, fallback: string) => (v && D.test(v) ? v : fallback);

/** Rekap kehadiran satu kelas pada rentang tanggal. Siswa tanpa catatan pada sesi dihitung sebagai "Belum tercatat". */
export async function rekap(kelasId: string, dari: string, sampai: string): Promise<Rekap> {
  const sesi = await sql<{ id: string; date: string; title: string }>(
    "SELECT id, date, title FROM sesi WHERE kelas_id = $1 AND date BETWEEN $2 AND $3 ORDER BY date, at", [kelasId, dari, sampai]);
  const rows = await sql<Omit<RekapRow, "kosong" | "pct">>(
    `SELECT u.id, u.name,
       count(*) FILTER (WHERE h.status = 'Hadir')::int AS "Hadir",
       count(*) FILTER (WHERE h.status = 'Izin')::int AS "Izin",
       count(*) FILTER (WHERE h.status = 'Sakit')::int AS "Sakit",
       count(*) FILTER (WHERE h.status = 'Alpa')::int AS "Alpa"
     FROM kelas_siswa ks JOIN users u ON u.id = ks.user_id
     LEFT JOIN sesi s ON s.kelas_id = ks.kelas_id AND s.date BETWEEN $2 AND $3
     LEFT JOIN hadir h ON h.sesi_id = s.id AND h.student_id = u.id
     WHERE ks.kelas_id = $1 GROUP BY u.id, u.name ORDER BY u.name`, [kelasId, dari, sampai]);
  const cells = await sql<{ sesi_id: string; student_id: string; status: string }>(
    `SELECT h.sesi_id, h.student_id, h.status FROM hadir h JOIN sesi s ON s.id = h.sesi_id WHERE s.kelas_id = $1 AND s.date BETWEEN $2 AND $3`, [kelasId, dari, sampai]);
  const total = sesi.length;
  return {
    total, sesi,
    rows: rows.map((r) => {
      const noted = r.Hadir + r.Izin + r.Sakit + r.Alpa;
      return { ...r, kosong: total - noted, pct: total ? Math.round((r.Hadir / total) * 100) : 0 };
    }),
    cell: Object.fromEntries(cells.map((c) => [`${c.student_id}:${c.sesi_id}`, c.status])),
  };
}

export async function kelasSaya(u: { id: string; role: string }) {
  return sql<{ id: string; name: string }>("SELECT id, name FROM kelas WHERE $1::boolean OR teacher_id = $2 ORDER BY name", [u.role === "admin", u.id]);
}
const esc = (v: string | number) => {
  const t = String(v);
  const safe = /^[=+\-@\t\r]/.test(t) ? `'${t}` : t;
  return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
};
export function toCsv(r: Rekap) {
  const head = ["Nama", "Hadir", "Izin", "Sakit", "Alpa", "Belum tercatat", "Total sesi", "Kehadiran (%)", ...r.sesi.map((s) => `${s.date} ${s.title}`)];
  const lines = r.rows.map((x) => [x.name, x.Hadir, x.Izin, x.Sakit, x.Alpa, x.kosong, r.total, x.pct, ...r.sesi.map((s) => r.cell[`${x.id}:${s.id}`] ?? "")]);
  return "\uFEFF" + [head, ...lines].map((l) => l.map(esc).join(",")).join("\r\n");
}
