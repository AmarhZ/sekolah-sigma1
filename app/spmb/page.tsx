import type { Metadata } from "next";
import PageHead from "@/components/PageHead";
import Cta from "@/components/Cta";
import { Icon } from "@/components/Art";
export const metadata: Metadata = { title: "SPMB" };

const faq = [
  ["Apakah ada biaya pendaftaran?", "[Isi sesuai kebijakan sekolah.]"],
  ["Bagaimana jika berkas belum lengkap?", "[Isi kebijakan kelengkapan berkas.]"],
  ["Kapan hasil seleksi diumumkan?", "Lihat tabel jadwal di atas. [Samakan dengan jadwal resmi.]"],
];

export default function Spmb() {
  return (
    <>
      <PageHead icon="pencil" title="Penerimaan Murid Baru" lead="Semua yang orang tua perlu siapkan: alur, syarat, dan jadwal pendaftaran." />
      <section className="section" id="alur"><div className="container grid">
        <h2 className="c4">Alur pendaftaran</h2>
        <ol className="c8 steps">
          {["Isi formulir pendaftaran daring.", "Unggah berkas persyaratan.", "Ikuti seleksi atau verifikasi. [Sesuaikan metode seleksi.]", "Lihat pengumuman hasil.", "Lakukan daftar ulang bila diterima."].map((s) => <li key={s}>{s}</li>)}
        </ol>
      </div></section>
      <section className="section tint" id="syarat"><div className="container grid">
        <h2 className="c4">Syarat pendaftaran</h2>
        <ul className="c8 list-plain">{["Fotokopi akta kelahiran", "Fotokopi kartu keluarga", "Ijazah atau surat keterangan lulus", "Pas foto terbaru", "[Tambahkan syarat lain]"].map((s) => <li key={s}><span className="ck"><Icon name="check" size={16} /></span>{s}</li>)}</ul>
      </div></section>
      <section className="section" id="jadwal"><div className="container grid">
        <h2 className="c4">Jadwal</h2>
        <div className="c8"><table><tbody>
          {[["Pendaftaran dibuka", "[isi tanggal]"], ["Pendaftaran ditutup", "[isi tanggal]"], ["Seleksi", "[isi tanggal]"], ["Pengumuman", "[isi tanggal]"], ["Daftar ulang", "[isi tanggal]"]].map(([a, b]) => (<tr key={a}><th scope="row">{a}</th><td>{b}</td></tr>))}
        </tbody></table></div>
      </div></section>
      <section className="section tint" id="faq"><div className="container grid">
        <h2 className="c4">Pertanyaan umum</h2>
        <div className="c8">{faq.map(([q, a]) => (<details key={q}><summary>{q}</summary><p>{a}</p></details>))}</div>
      </div></section>
      <div id="daftar"><Cta omr title="Siap mendaftar?" text="[Tautkan ke formulir pendaftaran resmi.]" href="#daftar" label="Isi formulir daring" /></div>
    </>
  );
}
