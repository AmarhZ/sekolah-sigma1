import Link from "next/link";
import Placeholder from "@/components/Placeholder";
import { Icon, IconName } from "@/components/Art";
import { latestBerita } from "@/lib/db";
import { fmtDate } from "@/lib/format";

const actions: { icon: IconName; title: string; text: string; href: string }[] = [
  { icon: "pencil", title: "Daftar SPMB", text: "Alur dan jadwal pendaftaran", href: "/spmb" },
  { icon: "cal", title: "Kalender akademik", text: "Tanggal penting tahun ajaran", href: "/akademik#kalender" },
  { icon: "mail", title: "Hubungi kami", text: "Pertanyaan dan kunjungan", href: "/kontak" },
];
const strengths: { icon: IconName; title: string; text: string }[] = [
  { icon: "flask", title: "Belajar dari praktik", text: "[Jelaskan satu praktik nyata di kelas.]" },
  { icon: "people", title: "Kelas yang dikenal guru", text: "[Jelaskan cara guru mengenal siswa.]" },
  { icon: "sprout", title: "Karakter lewat kebiasaan", text: "[Jelaskan kebiasaan harian sekolah.]" },
];

export default async function Home() {
  const news = await latestBerita(4);
  return (
    <>
      <section className="hero-full">
        {/* Ganti dengan foto sekolah asli: simpan di public/ lalu ubah src di bawah. */}
        <img className="hero-bg" src="/hero-sekolah.svg" alt="" width={1200} height={514} />
        <div className="hero-shade" />
        <div className="container hero-inner">
          <p className="hero-kicker">Sekolah Sigma 1 · [Kota]</p>
          <h1>Dari rasa ingin tahu menjadi karya.</h1>
          <p className="hero-lead">Siswa kami belajar lewat proyek, percobaan, dan diskusi yang dibimbing guru. [Ganti dengan kalimat sesuai sekolah.]</p>
          <div className="actions">
            <Link className="btn light" href="/spmb">Daftar sekarang</Link>
            <Link className="btn ghost-w" href="/profil">Lihat profil</Link>
          </div>
        </div>
      </section>

      <div className="container">
        <div className="actionbar">
          {actions.map((a) => (
            <Link href={a.href} className="act" key={a.href}>
              <span className="act-ico"><Icon name={a.icon} size={26} /></span>
              <span><strong>{a.title}</strong><small>{a.text}</small></span>
            </Link>
          ))}
        </div>
      </div>

      <section className="section">
        <div className="container">
          <h2 className="feat-title">Yang membedakan cara belajar di sini</h2>
          <div className="grid">
            {strengths.map((s) => (
              <div className="c4 feat" key={s.title}>
                <Icon name={s.icon} size={32} />
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {news.length > 0 && (
        <section className="section tint">
          <div className="container">
            <div className="grid" style={{ marginBottom: 32 }}>
              <h2 className="c8">Berita dan kegiatan terbaru</h2>
              <p className="c4" style={{ textAlign: "right" }}><Link href="/berita">Semua berita</Link></p>
            </div>
            <div className="grid">
              {news.map((n) => (
                <article className="c3 news-sq" key={n.id}>
                  <Link href={`/berita/${n.slug}`}>
                    <Placeholder label="Foto kegiatan" ratio="1 / 1" />
                    <p className="meta"><span className="tg">{n.tag}</span>{fmtDate(n.date)}</p>
                    <h3>{n.title}</h3>
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="section">
        <div className="container grid quote">
          <div className="c3"><Placeholder label="Foto" ratio="1 / 1" /></div>
          <div className="c8">
            <p className="quote-text">[Kutipan orang tua atau alumni. Pakai hanya bila ada izin tertulis.]</p>
            <p className="meta">[Nama], orang tua siswa</p>
          </div>
        </div>
      </section>
    </>
  );
}
