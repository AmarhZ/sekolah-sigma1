"use client";
import { useState } from "react";
import Placeholder from "./Placeholder";

const filters = ["Semua", "Kegiatan belajar", "Prestasi", "Fasilitas"] as const;
const items: { label: string; cat: (typeof filters)[number] }[] = [
  { label: "Kegiatan belajar di kelas", cat: "Kegiatan belajar" },
  { label: "Upacara dan apel", cat: "Kegiatan belajar" },
  { label: "Praktikum", cat: "Kegiatan belajar" },
  { label: "Olahraga", cat: "Prestasi" },
  { label: "Pentas seni", cat: "Prestasi" },
  { label: "Perpustakaan", cat: "Fasilitas" },
];

export default function GalleryGrid() {
  const [f, setF] = useState<(typeof filters)[number]>("Semua");
  return (
    <>
      <div className="chips" role="group" aria-label="Filter galeri">
        {filters.map((x) => (
          <button key={x} className={x === f ? "ch on" : "ch"} aria-pressed={x === f} onClick={() => setF(x)}>{x}</button>
        ))}
      </div>
      <div className="gallery">
        {items.filter((i) => f === "Semua" || i.cat === f).map((i) => (
          <Placeholder key={i.label} label={`Foto: ${i.label}`} ratio="4 / 3" />
        ))}
      </div>
    </>
  );
}
