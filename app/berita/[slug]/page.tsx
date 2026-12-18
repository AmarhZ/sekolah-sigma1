import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { load } from "@/lib/db";
import { fmtDate } from "@/lib/format";

type P = { params: Promise<{ slug: string }> };
const find = async (slug: string) => (await load("berita")).berita.find((b) => b.slug === slug && b.published);

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const b = await find((await params).slug);
  return { title: b?.title ?? "Berita", description: b?.excerpt };
}

export default async function Detail({ params }: P) {
  const b = await find((await params).slug);
  if (!b) notFound();
  return (
    <section className="section"><div className="container grid">
      <article className="c8">
        <p className="meta"><span className="tg">{b.tag}</span>{fmtDate(b.date)}</p>
        <h1 style={{ fontSize: "clamp(2rem,4vw,3rem)", marginBottom: 32 }}>{b.title}</h1>
        {b.body.split(/\n{2,}/).map((p, i) => (<p key={i}>{p}</p>))}
        <p><Link href="/berita">Kembali ke daftar berita</Link></p>
      </article>
    </div></section>
  );
}
