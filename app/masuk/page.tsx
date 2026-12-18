import type { Metadata } from "next";
import { redirect } from "next/navigation";
import PageHead from "@/components/PageHead";
import { login } from "@/app/actions";
import { getUser } from "@/lib/auth";
export const metadata: Metadata = { title: "Masuk" };

export default async function Masuk({ searchParams }: { searchParams: Promise<{ e?: string; next?: string }> }) {
  const { e, next } = await searchParams;
  if (await getUser()) redirect(next && next.startsWith("/") && !next.startsWith("//") ? next : "/kelas");
  return (
    <>
      <PageHead icon="school" title="Masuk" lead="Untuk guru, siswa, dan admin. Akun dibuat oleh admin sekolah." />
      <section className="section"><div className="container grid">
        <form className="c5 panel" action={login}>
          {e && <p className="notice err" role="alert">{e === "lock" ? "Terlalu banyak percobaan. Coba lagi 15 menit lagi." : "Nama pengguna atau kata sandi salah."}</p>}
          <input type="hidden" name="next" value={next ?? ""} />
          <label htmlFor="u">Nama pengguna</label><input id="u" name="username" autoComplete="username" required />
          <label htmlFor="p">Kata sandi</label><input id="p" name="password" type="password" autoComplete="current-password" required />
          <button className="btn" type="submit">Masuk</button>
        </form>
      </div></section>
    </>
  );
}
