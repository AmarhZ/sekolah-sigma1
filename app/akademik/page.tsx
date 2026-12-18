import type { Metadata } from "next";
import PageHead from "@/components/PageHead";
export const metadata: Metadata = { title: "Akademik" };

export default function Akademik() {
  return (
    <>
      <PageHead icon="book" title="Akademik" lead="Kurikulum, program belajar, kegiatan di luar kelas, dan kalender tahun ajaran." />
      <section className="section" id="kurikulum"><div className="container grid">
        <h2 className="c4">Kurikulum</h2>
        <div className="c8"><p>[Sebutkan kurikulum yang dipakai, misalnya Kurikulum Merdeka, dan jam belajar per pekan.]</p>
          <div className="timetable" role="table" aria-label="Contoh jadwal pelajaran">
            {["Jam", "Senin", "Selasa", "Rabu", "Kamis", "Jumat"].map((d) => <div className="h" role="columnheader" key={d}>{d}</div>)}
            {[0, 1, 2, 3].flatMap((r) => ["[jam]", ...Array(5).fill("[mapel]")].map((c, k) => <div role="cell" key={`${r}-${k}`}>{c}</div>))}
          </div>
          <p className="meta" style={{ marginTop: 10 }}>Contoh susunan jadwal pelajaran. Ganti dengan jadwal sebenarnya.</p></div>
      </div></section>
      <section className="section tint" id="program"><div className="container grid">
        <h2 className="c4">Program unggulan</h2>
        <div className="c8"><table><tbody>
          {["[Nama program 1]", "[Nama program 2]", "[Nama program 3]"].map((p) => (<tr key={p}><th scope="row">{p}</th><td>[Jelaskan isi program, siapa pesertanya, dan hasil yang diharapkan.]</td></tr>))}
        </tbody></table></div>
      </div></section>
      <section className="section" id="ekskul"><div className="container grid">
        <h2 className="c4">Ekstrakurikuler</h2>
        <ul className="c8 list-plain">{["[Pramuka]", "[Olahraga]", "[Seni]", "[Sains dan riset]"].map((e) => <li key={e}>{e}: [jadwal dan pembina]</li>)}</ul>
      </div></section>
      <section className="section tint" id="kalender"><div className="container grid">
        <h2 className="c4">Kalender akademik</h2>
        <div className="c8"><table><tbody>
          {[["Awal semester ganjil", "[isi tanggal]"], ["Penilaian tengah semester", "[isi tanggal]"], ["Pembagian rapor", "[isi tanggal]"], ["Awal semester genap", "[isi tanggal]"]].map(([a, b]) => (<tr key={a}><th scope="row">{a}</th><td>{b}</td></tr>))}
        </tbody></table></div>
      </div></section>
    </>
  );
}
