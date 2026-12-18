import type { Metadata } from "next";
import PageHead from "@/components/PageHead";
import GalleryGrid from "@/components/GalleryGrid";
export const metadata: Metadata = { title: "Galeri" };

export default function Galeri() {
  return (
    <>
      <PageHead icon="cam" title="Galeri" lead="Dokumentasi kegiatan belajar dan acara sekolah." />
      <section className="section"><div className="container"><GalleryGrid /></div></section>
    </>
  );
}
