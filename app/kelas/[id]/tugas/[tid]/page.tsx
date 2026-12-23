import Link from "next/link";
import { notFound } from "next/navigation";
import PageHead from "@/components/PageHead";
import { requireUser } from "@/lib/auth";
import { load } from "@/lib/db";
import { fmtDate } from "@/lib/format";
import FileField from "@/components/FileField";
import { uploadInfo } from "@/lib/storage";
import { kumpulkan, nilai } from "@/app/actions";

export default async function TugasDetail({ params, searchParams }: { params: Promise<{ id: string; tid: string }>; searchParams: Promise<{ ok?: string }> }) {
  const { id, tid } = await params;
  const { ok } = await searchParams;
  const u = await requireUser(undefined, `/kelas/${id}/tugas/${tid}`);
  const d = (await load());
  const k = d.kelas.find((x) => x.id === id);
  const t = d.tugas.find((x) => x.id === tid && x.kelasId === id);
  if (!k || !t) notFound();
  const up = uploadInfo();
  const manage = u.role === "admin" || k.teacherId === u.id;
  if (!manage && !k.studentIds.includes(u.id)) notFound();
  const subs = d.kumpul.filter((x) => x.tugasId === tid);
  const mine = subs.find((x) => x.studentId === u.id);
  return (
    <>
      <PageHead icon="pencil" title={t.title} lead={`${t.kind} untuk ${k.name}. Tenggat ${fmtDate(t.due)}.`} />
      <section className="section"><div className="container grid">
        <div className="c5">
          {t.body && <p style={{ whiteSpace: "pre-wrap" }}>{t.body}</p>}
          {t.file && <p><a href={`/api/berkas/${t.file}`}>Unduh {t.fileName}</a></p>}
          <p><Link href={`/kelas/${id}`}>Kembali ke kelas</Link></p>
        </div>
        <div className="c7">
          {!manage && (
            <form className="panel" action={kumpulkan}>
              <h2 style={{ fontSize: "1.4rem", marginBottom: 16 }}>Pekerjaan Anda</h2>
              {ok && <p className="notice" role="status">Tugas tersimpan.</p>}
              {mine && <p className="meta">Dikumpulkan {fmtDate(mine.at)}{mine.at.slice(0, 10) > t.due ? " (terlambat)" : ""}. {mine.score !== undefined ? `Nilai: ${mine.score}.` : "Belum dinilai."}</p>}
              {mine?.feedback && <p>Catatan guru: {mine.feedback}</p>}
              <input type="hidden" name="tugasId" value={tid} />
              <label htmlFor="x">Jawaban atau penjelasan</label><textarea id="x" name="text" defaultValue={mine?.text} />
              <label htmlFor="f">Berkas (maks. {up.maxMb} MB){mine?.fileName ? ` (sekarang: ${mine.fileName})` : ""}</label><FileField id="f" direct={up.direct} maxMb={up.maxMb} />
              <button className="btn">{mine ? "Perbarui pengumpulan" : "Kumpulkan"}</button>
            </form>
          )}
          {manage && (
            <>
              <h2 style={{ fontSize: "1.4rem", marginBottom: 16 }}>Pengumpulan siswa</h2>
              {k.studentIds.map((sid) => {
                const s = subs.find((x) => x.studentId === sid);
                return (
                  <div className="panel" key={sid} style={{ marginBottom: 16 }}>
                    <h3>{d.users.find((x) => x.id === sid)?.name}</h3>
                    {!s ? <p className="muted">Belum mengumpulkan.</p> : (
                      <>
                        <p className="meta">{fmtDate(s.at)}{s.at.slice(0, 10) > t.due ? " (terlambat)" : ""}</p>
                        {s.text && <p style={{ whiteSpace: "pre-wrap" }}>{s.text}</p>}
                        {s.file && <p><a href={`/api/berkas/${s.file}`}>Unduh {s.fileName}</a></p>}
                        <form action={nilai} className="row">
                          <input type="hidden" name="id" value={s.id} />
                          <input name="score" type="number" min={0} max={100} placeholder="Nilai" defaultValue={s.score} style={{ width: 90 }} aria-label="Nilai" />
                          <input name="feedback" placeholder="Catatan untuk siswa" defaultValue={s.feedback} aria-label="Catatan" />
                          <button className="btn ghost">Simpan</button>
                        </form>
                      </>
                    )}
                  </div>
                );
              })}
            </>
          )}
        </div>
      </div></section>
    </>
  );
}
