import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { getUser } from "@/lib/auth";
import "./globals.css";

const font = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Sekolah Sigma 1", template: "%s | Sekolah Sigma 1" },
  description: "Situs resmi Sekolah Sigma 1: profil, berita, akademik, dan pendaftaran peserta didik baru.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const u = await getUser();
  return (
    <html lang="id" className={font.variable}>
      <body>
        <a href="#isi" className="skip">Lewati ke konten</a>
        <Header user={u ? { name: u.name, role: u.role } : null} />
        <main id="isi">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
