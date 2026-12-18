import Link from "next/link";
import { load } from "@/lib/db";
import { fmtDate } from "@/lib/format";

export default async function AdminPresensi() {
  const d = (await load());
  const sesi = [...d.sesi].sort((a, b) => b.at.localeCompare(a.at));
  return (
    <table className="data"><thead><tr><th>Tanggal</th><th>Kelas dan sesi</th><th>Hadir</th><th>Izin/Sakit</th><th>Alpa</th><th></th></tr></thead><tbody>
      {sesi.length === 0 && <tr><td colSpan={6}>Belum ada sesi presensi.</td></tr>}
      {sesi.map((s) => {
        const k = d.kelas.find((x) => x.id === s.kelasId);
        const h = d.hadir.filter((x) => x.sesiId === s.id);
        const c = (st: string[]) => h.filter((x) => st.includes(x.status)).length;
        return (<tr key={s.id}><td>{fmtDate(s.date)}</td><td>{k?.name}: {s.title}</td><td>{c(["Hadir"])}</td><td>{c(["Izin", "Sakit"])}</td><td>{c(["Alpa"])}</td><td><Link href={`/presensi/${s.id}`}>Lihat dan ubah</Link></td></tr>);
      })}
    </tbody></table>
  );
}
