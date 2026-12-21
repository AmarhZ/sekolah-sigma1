import type { Metadata } from "next";
import Link from "next/link";
import PageHead from "@/components/PageHead";
import { requireUser } from "@/lib/auth";
export const metadata: Metadata = { title: "Admin" };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireUser(["admin"], "/admin");
  return (
    <>
      <PageHead icon="school" title="Admin" lead="Pantau dan ubah data sekolah: pengguna, kelas, presensi, dan berita." />
      <div className="container"><nav className="subnav" aria-label="Admin">
        {[["/admin", "Ringkasan"], ["/admin/pengguna", "Pengguna"], ["/admin/kelas", "Kelas"], ["/admin/presensi", "Presensi"], ["/presensi/rekap", "Rekap"], ["/admin/berkas", "Berkas"], ["/admin/berita", "Berita"]].map(([h, l]) => <Link key={h} href={h}>{l}</Link>)}
      </nav></div>
      <section className="section" style={{ paddingTop: 48 }}><div className="container">{children}</div></section>
    </>
  );
}
