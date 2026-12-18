import type { Metadata } from "next";
import PageHead from "@/components/PageHead";
import Placeholder from "@/components/Placeholder";
export const metadata: Metadata = { title: "Profil Sekolah" };

const facilities = ["Ruang kelas", "Perpustakaan", "Laboratorium sains", "Laboratorium komputer", "Lapangan olahraga", "Ruang ibadah"];

export default function Profil() {
  return (
    <>
      <PageHead icon="school" title="Profil Sekolah" lead="Siapa kami, apa yang kami yakini tentang belajar, dan tempat siswa menjalaninya." />
      <section className="section" id="sambutan"><div className="container grid">
        <div className="c4"><Placeholder label="Foto kepala sekolah" ratio="4 / 5" /></div>
        <div className="c7"><h2 style={{ marginBottom: 24 }}>Sambutan kepala sekolah</h2>
          <p>[Isi sambutan 3 paragraf: sikap sekolah terhadap belajar, harapan untuk siswa, dan ajakan kepada orang tua.]</p>
          <p><strong>[Nama kepala sekolah]</strong><br />Kepala Sekolah Sigma 1</p></div>
      </div></section>
      <section className="section tint" id="visi-misi"><div className="container grid">
        <h2 className="c4">Visi dan misi</h2>
        <div className="c8"><h3>Visi</h3><p style={{ marginTop: 8 }}>[Isi visi resmi sekolah.]</p>
          <h3 style={{ marginTop: 32 }}>Misi</h3>
          <ul className="list-plain" style={{ marginTop: 8 }}>{["[Isi misi 1]", "[Isi misi 2]", "[Isi misi 3]"].map((m) => <li key={m}>{m}</li>)}</ul></div>
      </div></section>
      <section className="section" id="sejarah"><div className="container grid">
        <h2 className="c4">Sejarah</h2>
        <div className="c8"><p>[Isi sejarah berdirinya sekolah: tahun, pendiri, dan perubahan penting. Gunakan data asli.]</p></div>
      </div></section>
      <section className="section tint" id="fasilitas"><div className="container">
        <h2 style={{ marginBottom: 32 }}>Fasilitas</h2>
        <div className="grid">{facilities.map((f) => (
          <div className="c4" key={f}><Placeholder label={`Foto ${f.toLowerCase()}`} ratio="3 / 2" /><h3 style={{ marginTop: 12 }}>{f}</h3></div>))}</div>
      </div></section>
    </>
  );
}
