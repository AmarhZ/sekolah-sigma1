import Link from "next/link";
import { load } from "@/lib/db";
import { fmtDate, today } from "@/lib/format";
import { hapusBerita, simpanBerita } from "@/app/actions";

export default async function AdminBerita({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  const { edit } = await searchParams;
  const list = (await load()).berita.sort((a, b) => b.date.localeCompare(a.date));
  const e = list.find((b) => b.id === edit);
  return (
    <div className="grid">
      <form className="c5 panel" action={simpanBerita} key={e?.id ?? "baru"}>
        <h2 style={{ fontSize: "1.3rem", marginBottom: 12 }}>{e ? "Ubah berita" : "Berita baru"}</h2>
        <input type="hidden" name="id" value={e?.id ?? ""} />
        <label htmlFor="bt">Judul</label><input id="bt" name="title" defaultValue={e?.title} required maxLength={160} />
        <label htmlFor="bg">Kategori</label><select id="bg" name="tag" defaultValue={e?.tag ?? "Berita"}><option>Berita</option><option>Pengumuman</option><option>Kegiatan</option></select>
        <label htmlFor="bd">Tanggal</label><input id="bd" name="date" type="date" defaultValue={e?.date ?? today()} />
        <label htmlFor="be">Ringkasan</label><textarea id="be" name="excerpt" defaultValue={e?.excerpt} maxLength={300} style={{ minHeight: 80 }} />
        <label htmlFor="bb">Isi (pisahkan paragraf dengan baris kosong)</label><textarea id="bb" name="body" defaultValue={e?.body} style={{ minHeight: 200 }} />
        <label className="check"><input type="checkbox" name="published" defaultChecked={e?.published ?? true} style={{ width: "auto", marginBottom: 0 }} /> Terbitkan</label>
        <button className="btn">Simpan</button> {e && <Link href="/admin/berita">Batal</Link>}
      </form>
      <div className="c7"><table className="data"><thead><tr><th>Tanggal</th><th>Judul</th><th></th></tr></thead><tbody>
        {list.map((b) => (<tr key={b.id}><td>{fmtDate(b.date)}</td><td>{b.title} {!b.published && <span className="badge Alpa">Draf</span>}</td>
          <td className="row"><Link href={`/admin/berita?edit=${b.id}`}>Ubah</Link><form action={hapusBerita}><input type="hidden" name="id" value={b.id} /><button className="linkbtn danger">Hapus</button></form></td></tr>))}
      </tbody></table></div>
    </div>
  );
}
