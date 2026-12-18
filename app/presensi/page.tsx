import type { Metadata } from "next";
import Link from "next/link";
import PageHead from "@/components/PageHead";
import { requireUser } from "@/lib/auth";
import { load } from "@/lib/db";
import { fmtDate, today } from "@/lib/format";
import { absen, buatSesi } from "@/app/actions";
export const metadata: Metadata = { title: "Presensi" };

export default async function Presensi({ searchParams }: { searchParams: Promise<{ ok?: string; dup?: string; err?: string }> }) {
  const q = await searchParams;
  const u = await requireUser(undefined, "/presensi");
  const d = (await load());
  if (u.role === "siswa") {
    const mine = d.hadir.filter((h) => h.studentId === u.id).map((h) => ({ h, s: d.sesi.find((x) => x.id === h.sesiId) })).filter((r) => r.s);
    return (
      <>
        <PageHead icon="check" title="Presensi" lead="Pindai QR dari guru dengan kamera ponsel, atau masukkan kode presensi." />
        <section className="section"><div className="container grid">
          <form className="c5 panel" action={absen}>
            {q.ok && <p className="notice" role="status">Kehadiran Anda tercatat.</p>}
            {q.dup && <p className="notice" role="status">Anda sudah tercatat untuk sesi ini.</p>}
            {q.err && <p className="notice err" role="alert">Kode salah, sesi sudah ditutup, atau Anda bukan siswa kelas ini.</p>}
            <label htmlFor="k">Kode presensi</label>
            <input id="k" name="kode" maxLength={8} autoComplete="off" required style={{ textTransform: "uppercase", letterSpacing: ".2em" }} />
            <button className="btn">Absen sekarang</button>
          </form>
          <div className="c7">
            <h2 style={{ fontSize: "1.4rem", marginBottom: 12 }}>Riwayat kehadiran</h2>
            <p className="muted">{(["Hadir", "Izin", "Sakit", "Alpa"] as const).map((x) => `${x} ${mine.filter((r) => r.h.status === x).length}`).join(" · ")}</p>
            <table className="data"><thead><tr><th>Tanggal</th><th>Kelas dan sesi</th><th>Status</th></tr></thead><tbody>
              {mine.length === 0 && <tr><td colSpan={3}>Belum ada catatan.</td></tr>}
              {mine.map(({ h, s }) => (<tr key={h.sesiId}><td>{fmtDate(s!.date)}</td><td>{d.kelas.find((k) => k.id === s!.kelasId)?.name}: {s!.title}</td><td><span className={`badge ${h.status}`}>{h.status}</span></td></tr>))}
            </tbody></table>
          </div>
        </div></section>
      </>
    );
  }
  const mineK = d.kelas.filter((k) => u.role === "admin" || k.teacherId === u.id);
  const sesi = d.sesi.filter((s) => mineK.some((k) => k.id === s.kelasId)).sort((a, b) => b.at.localeCompare(a.at));
  return (
    <>
      <PageHead icon="check" title="Presensi" lead="Buat sesi presensi dengan kode QR, lalu koreksi manual bila perlu." />
      <section className="section"><div className="container grid">
        <form className="c5 panel" action={buatSesi}>
          <h2 style={{ fontSize: "1.4rem", marginBottom: 16 }}>Sesi baru</h2>
          <label htmlFor="kl">Kelas</label>
          <select id="kl" name="kelasId" required>{mineK.map((k) => <option key={k.id} value={k.id}>{k.name}</option>)}</select>
          <label htmlFor="jt">Judul sesi</label><input id="jt" name="title" placeholder="Pertemuan 1" maxLength={120} />
          <label htmlFor="tg">Tanggal</label><input id="tg" name="date" type="date" defaultValue={today()} />
          <button className="btn" disabled={mineK.length === 0}>Buat dan tampilkan QR</button>
        </form>
        <div className="c7">
          <div className="row" style={{ justifyContent: "space-between", marginBottom: 12 }}><h2 style={{ fontSize: "1.4rem" }}>Sesi terbaru</h2><Link className="btn ghost" href="/presensi/rekap">Rekap kehadiran</Link></div>
          <table className="data"><thead><tr><th>Tanggal</th><th>Sesi</th><th>Hadir</th><th></th></tr></thead><tbody>
            {sesi.length === 0 && <tr><td colSpan={4}>Belum ada sesi.</td></tr>}
            {sesi.map((s) => {
              const k = d.kelas.find((x) => x.id === s.kelasId)!;
              const n = d.hadir.filter((h) => h.sesiId === s.id && h.status === "Hadir").length;
              return (<tr key={s.id}><td>{fmtDate(s.date)}</td><td>{k.name}: {s.title} {s.open && <span className="badge Hadir">Terbuka</span>}</td><td>{n}/{k.studentIds.length}</td><td><Link href={`/presensi/${s.id}`}>Buka</Link></td></tr>);
            })}
          </tbody></table>
        </div>
      </div></section>
    </>
  );
}
