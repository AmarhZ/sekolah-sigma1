import Link from "next/link";
import { notFound } from "next/navigation";
import PageHead from "@/components/PageHead";
import { requireUser } from "@/lib/auth";
import { load } from "@/lib/db";
import { fmtDate } from "@/lib/format";
import FileField from "@/components/FileField";
import { uploadInfo } from "@/lib/storage";
import { hapusItemKelas, tambahMateri, tambahTugas } from "@/app/actions";

export default async function KelasDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const u = await requireUser(undefined, `/kelas/${id}`);
  const d = (await load());
  const k = d.kelas.find((x) => x.id === id);
  if (!k) notFound();
  const up = uploadInfo();
  const manage = u.role === "admin" || k.teacherId === u.id;
  if (!manage && !k.studentIds.includes(u.id)) notFound();
  const materi = d.materi.filter((m) => m.kelasId === id).sort((a, b) => b.at.localeCompare(a.at));
  const tugas = d.tugas.filter((t) => t.kelasId === id).sort((a, b) => a.due.localeCompare(b.due));
  const del = (tipe: string, iid: string) => (
    <form action={hapusItemKelas}><input type="hidden" name="kelasId" value={id} /><input type="hidden" name="id" value={iid} /><input type="hidden" name="tipe" value={tipe} /><button className="linkbtn danger">Hapus</button></form>
  );
  return (
    <>
      <PageHead icon="book" title={k.name} lead={`${k.subject}. Pengajar: ${d.users.find((x) => x.id === k.teacherId)?.name ?? "belum ditentukan"}.`} />
      <section className="section"><div className="container grid">
        <div className="c6">
          <h2>Materi</h2>
          {materi.length === 0 && <p className="muted" style={{ marginTop: 16 }}>Belum ada materi.</p>}
          {materi.map((m) => (
            <article className="rule" key={m.id} style={{ marginTop: 16 }}>
              <h3>{m.title}</h3><p className="meta">{fmtDate(m.at)}</p>
              {m.body && <p style={{ whiteSpace: "pre-wrap" }}>{m.body}</p>}
              {m.file && <p><a href={`/api/berkas/${m.file}`}>Unduh {m.fileName}</a></p>}
              {manage && del("materi", m.id)}
            </article>
          ))}
          {manage && (
            <details className="panel" style={{ marginTop: 24 }}><summary>Tambah materi</summary>
              <form action={tambahMateri}>
                <input type="hidden" name="kelasId" value={id} />
                <label htmlFor="mt">Judul</label><input id="mt" name="title" required maxLength={160} />
                <label htmlFor="mb">Isi atau penjelasan</label><textarea id="mb" name="body" />
                <label htmlFor="mf">Berkas (maks. {up.maxMb} MB)</label><FileField id="mf" direct={up.direct} maxMb={up.maxMb} />
                <button className="btn">Unggah materi</button>
              </form>
            </details>
          )}
        </div>
        <div className="c6">
          <h2>Tugas dan proyek</h2>
          {tugas.length === 0 && <p className="muted" style={{ marginTop: 16 }}>Belum ada tugas.</p>}
          {tugas.map((t) => {
            const mine = d.kumpul.find((x) => x.tugasId === t.id && x.studentId === u.id);
            return (
              <article className="rule" key={t.id} style={{ marginTop: 16 }}>
                <p className="meta"><span className="tg">{t.kind}</span>Tenggat {fmtDate(t.due)}{!manage && (mine ? " · sudah dikumpulkan" : " · belum dikumpulkan")}</p>
                <h3><Link href={`/kelas/${id}/tugas/${t.id}`}>{t.title}</Link></h3>
                {manage && <p className="meta">{d.kumpul.filter((x) => x.tugasId === t.id).length} dari {k.studentIds.length} siswa mengumpulkan</p>}
                {manage && del("tugas", t.id)}
              </article>
            );
          })}
          {manage && (
            <details className="panel" style={{ marginTop: 24 }}><summary>Buat tugas atau proyek</summary>
              <form action={tambahTugas}>
                <input type="hidden" name="kelasId" value={id} />
                <label htmlFor="tt">Judul</label><input id="tt" name="title" required maxLength={160} />
                <label htmlFor="tk">Jenis</label><select id="tk" name="kind"><option>Tugas</option><option>Proyek</option><option>Kuis</option></select>
                <label htmlFor="td">Tenggat</label><input id="td" name="due" type="date" required />
                <label htmlFor="tb">Petunjuk</label><textarea id="tb" name="body" />
                <label htmlFor="tf">Lampiran (opsional, maks. {up.maxMb} MB)</label><FileField id="tf" direct={up.direct} maxMb={up.maxMb} />
                <button className="btn">Terbitkan</button>
              </form>
            </details>
          )}
        </div>
      </div></section>
    </>
  );
}
