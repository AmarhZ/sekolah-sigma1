import type { Metadata } from "next";
import Link from "next/link";
import PageHead from "@/components/PageHead";
import { load } from "@/lib/db";
import { fmtDate } from "@/lib/format";
export const metadata: Metadata = { title: "Berita dan Informasi" };
export const dynamic = "force-dynamic";

export default async function Berita() {
  const list = (await load("berita")).berita.filter((b) => b.published).sort((a, b) => b.date.localeCompare(a.date));
  return (
    <>
      <PageHead icon="news" title="Berita dan Informasi" lead="Kabar kegiatan, pengumuman resmi, dan agenda sekolah dalam satu tempat." />
      <section className="section"><div className="container grid">
        <div className="c8">
          {list.length === 0 && <p>Belum ada berita.</p>}
          {list.map((n) => (
            <article className="news-item" key={n.id}>
              <p className="meta"><span className="tg">{n.tag}</span>{fmtDate(n.date)}</p>
              <Link href={`/berita/${n.slug}`}><h3 style={{ fontSize: "1.5rem" }}>{n.title}</h3></Link>
              <p style={{ marginTop: 8 }}>{n.excerpt}</p>
            </article>
          ))}
        </div>
        <aside className="c4">
          <div id="pengumuman" className="rule"><h3>Pengumuman</h3>
            <ul className="list-plain" style={{ marginTop: 12 }}><li>[Isi pengumuman resmi 1]</li><li>[Isi pengumuman resmi 2]</li></ul></div>
          <div id="agenda" className="rule" style={{ marginTop: 40 }}><h3>Agenda sekolah</h3>
            <ul className="list-plain" style={{ marginTop: 12 }}><li>[Tanggal] [Nama kegiatan]</li><li>[Tanggal] [Nama kegiatan]</li></ul></div>
        </aside>
      </div></section>
    </>
  );
}
