import type { Metadata } from "next";
import PageHead from "@/components/PageHead";
import { school } from "@/lib/data";
export const metadata: Metadata = { title: "Kontak" };

export default function Kontak() {
  return (
    <>
      <PageHead icon="mail" title="Kontak" lead="Hubungi kami untuk pertanyaan umum, kunjungan, atau informasi pendaftaran." />
      <section className="section"><div className="container grid">
        <div className="c5">
          <h2 style={{ marginBottom: 20 }}>Alamat dan jam layanan</h2>
          <p>{school.address}</p><p>{school.phone}</p>
          <p><a href={`mailto:${school.email}`}>{school.email}</a></p><p>{school.hours}</p>
          <img className="map-art" src="/peta-sekolah.svg" alt="Peta lokasi Sekolah Sigma 1 (ganti dengan peta asli)" width={480} height={360} />
        </div>
        <form className="c7" action={`mailto:${school.email}`} method="post" encType="text/plain">
          <h2 style={{ marginBottom: 20 }}>Kirim pesan</h2>
          <label htmlFor="nama">Nama</label><input id="nama" name="nama" autoComplete="name" required />
          <label htmlFor="email">Email</label><input id="email" name="email" type="email" autoComplete="email" required />
          <label htmlFor="topik">Topik</label>
          <select id="topik" name="topik"><option>Informasi umum</option><option>SPMB</option><option>Akademik</option></select>
          <label htmlFor="pesan">Pesan</label><textarea id="pesan" name="pesan" required />
          <button className="btn" type="submit">Kirim pesan</button>
        </form>
      </div></section>
    </>
  );
}
