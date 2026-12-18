import type { Metadata } from "next";
import Link from "next/link";
import PageHead from "@/components/PageHead";
import { requireUser } from "@/lib/auth";
import { load } from "@/lib/db";
export const metadata: Metadata = { title: "Kelas" };

export default async function Kelas() {
  const u = await requireUser(undefined, "/kelas");
  const d = (await load());
  const list = d.kelas.filter((k) => u.role === "admin" || k.teacherId === u.id || k.studentIds.includes(u.id));
  return (
    <>
      <PageHead icon="book" title="Kelas" lead={u.role === "siswa" ? "Materi dan tugas dari guru Anda." : "Kelola materi dan tugas untuk kelas Anda."} />
      <section className="section"><div className="container grid">
        {list.length === 0 && <p className="c12">Belum ada kelas. {u.role === "admin" ? <Link href="/admin/kelas">Buat kelas</Link> : "Hubungi admin sekolah."}</p>}
        {list.map((k) => {
          const open = d.tugas.filter((t) => t.kelasId === k.id).length;
          return (
            <Link href={`/kelas/${k.id}`} key={k.id} className="c4 panel card">
              <h3>{k.name}</h3>
              <p className="muted">{k.subject} · {d.users.find((x) => x.id === k.teacherId)?.name ?? "Belum ada guru"}</p>
              <p className="muted">{d.materi.filter((m) => m.kelasId === k.id).length} materi, {open} tugas</p>
            </Link>
          );
        })}
      </div></section>
    </>
  );
}
