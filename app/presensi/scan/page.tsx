import PageHead from "@/components/PageHead";
import { requireUser } from "@/lib/auth";
import { load } from "@/lib/db";
import { absen } from "@/app/actions";

export default async function Scan({ searchParams }: { searchParams: Promise<{ kode?: string }> }) {
  const kode = ((await searchParams).kode ?? "").toUpperCase().slice(0, 8);
  const u = await requireUser(["siswa"], `/presensi/scan?kode=${encodeURIComponent(kode)}`);
  const d = (await load());
  const s = d.sesi.find((x) => x.open && x.code === kode);
  const k = s && d.kelas.find((x) => x.id === s.kelasId);
  const ok = !!s && !!k && k.studentIds.includes(u.id);
  return (
    <>
      <PageHead icon="check" title="Konfirmasi kehadiran" lead={ok ? `${k!.name}: ${s!.title}` : "Kode tidak berlaku."} />
      <section className="section"><div className="container grid">
        {ok ? (
          <form className="c5 panel" action={absen}>
            <p>Anda masuk sebagai <strong>{u.name}</strong>. Tekan tombol untuk mencatat kehadiran.</p>
            <input type="hidden" name="kode" value={kode} /><input type="hidden" name="via" value="QR" />
            <button className="btn">Saya hadir</button>
          </form>
        ) : <p className="c12">Sesi sudah ditutup, kode salah, atau Anda bukan siswa di kelas ini.</p>}
      </div></section>
    </>
  );
}
