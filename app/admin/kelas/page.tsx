import { load } from "@/lib/db";
import { buatKelas, hapusKelas, ubahKelas } from "@/app/actions";

export default async function AdminKelas() {
  const d = (await load());
  const guru = d.users.filter((u) => u.role === "guru" || u.role === "admin");
  const siswa = d.users.filter((u) => u.role === "siswa");
  return (
    <div className="grid">
      <form className="c4 panel" action={buatKelas}>
        <h2 style={{ fontSize: "1.3rem", marginBottom: 12 }}>Kelas baru</h2>
        <label htmlFor="kn">Nama kelas</label><input id="kn" name="name" required />
        <label htmlFor="ks">Mata pelajaran</label><input id="ks" name="subject" />
        <label htmlFor="kg">Guru pengampu</label><select id="kg" name="teacherId">{guru.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}</select>
        <button className="btn">Buat kelas</button>
      </form>
      <div className="c8">
        {d.kelas.map((k) => (
          <div className="panel" key={k.id} style={{ marginBottom: 20 }}>
            <h3>{k.name} <span className="muted">{k.subject}</span></h3>
            <form action={ubahKelas}>
              <input type="hidden" name="id" value={k.id} />
              <label htmlFor={`g${k.id}`}>Guru</label>
              <select id={`g${k.id}`} name="teacherId" defaultValue={k.teacherId}>{guru.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}</select>
              <label htmlFor={`s${k.id}`}>Siswa (tahan Ctrl atau Cmd untuk memilih banyak)</label>
              <select id={`s${k.id}`} name="siswa" multiple size={Math.min(8, Math.max(3, siswa.length))} defaultValue={k.studentIds}>{siswa.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
              <button className="btn ghost">Simpan anggota</button>
            </form>
            <form action={hapusKelas} style={{ marginTop: 12 }}><input type="hidden" name="id" value={k.id} /><button className="linkbtn danger">Hapus kelas beserta isinya</button></form>
          </div>
        ))}
      </div>
    </div>
  );
}
