import type { Metadata } from "next";
import Link from "next/link";
import PageHead from "@/components/PageHead";
import { requireUser } from "@/lib/auth";
import { rekap, kelasSaya, okDate } from "@/lib/rekap";
import { fmtDate, today } from "@/lib/format";
export const metadata: Metadata = { title: "Rekap presensi" };

const INIT: Record<string, string> = { Hadir: "H", Izin: "I", Sakit: "S", Alpa: "A" };

export default async function Rekap({ searchParams }: { searchParams: Promise<{ kelas?: string; dari?: string; sampai?: string }> }) {
  const q = await searchParams;
  const u = await requireUser(["guru", "admin"], "/presensi/rekap");
  const daftar = await kelasSaya(u);
  const kelas = daftar.find((k) => k.id === q.kelas) ?? daftar[0];
  const dari = okDate(q.dari, today().slice(0, 8) + "01");
  const sampai = okDate(q.sampai, today());
  const r = kelas ? await rekap(kelas.id, dari, sampai) : null;
  const qs = kelas ? `kelas=${kelas.id}&dari=${dari}&sampai=${sampai}` : "";
  return (
    <>
      <PageHead icon="check" title="Rekap presensi" lead="Ringkasan kehadiran per kelas dan rentang tanggal. Bisa diunduh sebagai file CSV untuk Excel." />
      <section className="section"><div className="container">
        <form className="panel row" method="get" action="/presensi/rekap" style={{ alignItems: "end", marginBottom: 32 }}>
          <div><label htmlFor="kl">Kelas</label>
            <select id="kl" name="kelas" defaultValue={kelas?.id} style={{ marginBottom: 0 }}>{daftar.map((k) => <option key={k.id} value={k.id}>{k.name}</option>)}</select></div>
          <div><label htmlFor="dr">Dari</label><input id="dr" name="dari" type="date" defaultValue={dari} /></div>
          <div><label htmlFor="sp">Sampai</label><input id="sp" name="sampai" type="date" defaultValue={sampai} /></div>
          <button className="btn">Tampilkan</button>
          {r && <a className="btn ghost" href={`/presensi/rekap/csv?${qs}`}>Unduh CSV</a>}
        </form>
        {!r && <p>Belum ada kelas.</p>}
        {r && (
          <>
            <p className="muted">{kelas!.name}, {fmtDate(dari)} sampai {fmtDate(sampai)}: {r.total} sesi. Kehadiran dihitung dari jumlah Hadir dibagi seluruh sesi pada rentang ini.</p>
            <table className="data"><thead><tr><th>Nama</th><th>Hadir</th><th>Izin</th><th>Sakit</th><th>Alpa</th><th>Belum tercatat</th><th>Kehadiran</th></tr></thead><tbody>
              {r.rows.length === 0 && <tr><td colSpan={7}>Kelas belum punya siswa.</td></tr>}
              {r.rows.map((x) => (
                <tr key={x.id}><td>{x.name}</td><td>{x.Hadir}</td><td>{x.Izin}</td><td>{x.Sakit}</td><td>{x.Alpa}</td><td>{x.kosong}</td>
                  <td><span className="pct"><span className="bar" aria-hidden="true"><i style={{ width: `${x.pct}%` }} /></span>{x.pct}%</span></td></tr>
              ))}
            </tbody></table>
            {r.sesi.length > 0 && (
              <details className="panel" style={{ marginTop: 32 }}><summary>Rincian per pertemuan</summary>
                <div style={{ overflowX: "auto" }}><table className="data matrix"><thead><tr><th>Nama</th>{r.sesi.map((s) => <th key={s.id} title={s.title}>{s.date.slice(5)}</th>)}</tr></thead><tbody>
                  {r.rows.map((x) => (<tr key={x.id}><td>{x.name}</td>{r.sesi.map((s) => { const st = r.cell[`${x.id}:${s.id}`]; return <td key={s.id}>{st ? <span className={`badge ${st}`}>{INIT[st]}</span> : <span className="muted">-</span>}</td>; })}</tr>))}
                </tbody></table></div>
                <p className="muted">H hadir, I izin, S sakit, A alpa, tanda minus berarti belum tercatat.</p>
              </details>
            )}
          </>
        )}
        <p style={{ marginTop: 24 }}><Link href="/presensi">Kembali ke presensi</Link></p>
      </div></section>
    </>
  );
}
