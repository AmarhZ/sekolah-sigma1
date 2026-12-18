import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import QRCode from "qrcode";
import PageHead from "@/components/PageHead";
import { requireUser } from "@/lib/auth";
import { STATUSES, load } from "@/lib/db";
import { fmtDate } from "@/lib/format";
import { bukaTutupSesi, setHadir } from "@/app/actions";

export default async function Sesi({ params }: { params: Promise<{ sid: string }> }) {
  const { sid } = await params;
  const u = await requireUser(["guru", "admin"], `/presensi/${sid}`);
  const d = (await load());
  const s = d.sesi.find((x) => x.id === sid);
  const k = s && d.kelas.find((x) => x.id === s.kelasId);
  if (!s || !k || (u.role !== "admin" && k.teacherId !== u.id)) notFound();
  const h = await headers();
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}`;
  const svg = s.open ? await QRCode.toString(`${base}/presensi/scan?kode=${s.code}`, { type: "svg", margin: 1, width: 260 }) : "";
  return (
    <>
      <PageHead icon="check" title={s.title} lead={`${k.name}, ${fmtDate(s.date)}.`} />
      <section className="section"><div className="container grid">
        <div className="c4 panel">
          {s.open ? (
            <>
              <div className="qr" aria-label="Kode QR presensi" dangerouslySetInnerHTML={{ __html: svg }} />
              <p className="muted">Atau masukkan kode:</p>
              <p className="code">{s.code}</p>
            </>
          ) : <p>Sesi ditutup. Siswa tidak bisa lagi absen sendiri.</p>}
          <form action={bukaTutupSesi}><input type="hidden" name="sesiId" value={sid} />
            <button className="btn ghost">{s.open ? "Tutup sesi" : "Buka lagi (kode baru)"}</button></form>
          <p style={{ marginTop: 16 }}><Link href="/presensi">Semua sesi</Link></p>
        </div>
        <div className="c8">
          <h2 style={{ fontSize: "1.4rem", marginBottom: 12 }}>Daftar siswa</h2>
          <table className="data"><thead><tr><th>Nama</th><th>Status</th><th>Ubah manual</th></tr></thead><tbody>
            {k.studentIds.map((stu) => {
              const r = d.hadir.find((x) => x.sesiId === sid && x.studentId === stu);
              return (
                <tr key={stu}>
                  <td>{d.users.find((x) => x.id === stu)?.name}</td>
                  <td>{r ? <><span className={`badge ${r.status}`}>{r.status}</span> <span className="muted">via {r.via}</span></> : <span className="muted">Belum</span>}</td>
                  <td><form action={setHadir} className="row">
                    <input type="hidden" name="sesiId" value={sid} /><input type="hidden" name="studentId" value={stu} />
                    <select name="status" defaultValue={r?.status ?? "Hadir"} aria-label="Status" style={{ marginBottom: 0 }}>{STATUSES.map((x) => <option key={x}>{x}</option>)}</select>
                    <button className="btn ghost">Simpan</button></form></td>
                </tr>
              );
            })}
          </tbody></table>
        </div>
      </div></section>
    </>
  );
}
