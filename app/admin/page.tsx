import { load } from "@/lib/db";
import { fmtDate } from "@/lib/format";

export default async function Ringkasan() {
  const d = (await load());
  const stat: [string, number][] = [["Guru", d.users.filter((u) => u.role === "guru").length], ["Siswa", d.users.filter((u) => u.role === "siswa").length], ["Kelas", d.kelas.length], ["Tugas aktif", d.tugas.length], ["Sesi presensi", d.sesi.length], ["Berita terbit", d.berita.filter((b) => b.published).length]];
  const recent = [...d.kumpul].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 6);
  return (
    <>
      <div className="grid">{stat.map(([l, n]) => (<div className="c4 panel" key={l}><p className="muted" style={{ margin: 0 }}>{l}</p><p style={{ fontSize: "2.4rem", fontWeight: 700, color: "#0B2A5B", margin: 0 }}>{n}</p></div>))}</div>
      <h2 style={{ fontSize: "1.4rem", margin: "40px 0 12px" }}>Pengumpulan tugas terbaru</h2>
      <table className="data"><thead><tr><th>Waktu</th><th>Siswa</th><th>Tugas</th></tr></thead><tbody>
        {recent.length === 0 && <tr><td colSpan={3}>Belum ada.</td></tr>}
        {recent.map((r) => (<tr key={r.id}><td>{fmtDate(r.at)}</td><td>{d.users.find((u) => u.id === r.studentId)?.name}</td><td>{d.tugas.find((t) => t.id === r.tugasId)?.title}</td></tr>))}
      </tbody></table>
    </>
  );
}
