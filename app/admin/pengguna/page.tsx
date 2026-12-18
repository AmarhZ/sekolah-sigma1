import { load } from "@/lib/db";
import { hapusUser, resetPassword, tambahUser } from "@/app/actions";

export default async function Pengguna({ searchParams }: { searchParams: Promise<{ e?: string; ok?: string }> }) {
  const q = await searchParams;
  const users = (await load()).users;
  const msg = q.e === "1" ? "Data belum lengkap atau kata sandi kurang dari 8 karakter." : q.e === "2" ? "Nama pengguna sudah dipakai." : q.e === "3" ? "Anda tidak bisa menghapus akun sendiri." : q.ok ? "Kata sandi diperbarui." : "";
  return (
    <div className="grid">
      <form className="c4 panel" action={tambahUser}>
        <h2 style={{ fontSize: "1.3rem", marginBottom: 12 }}>Tambah pengguna</h2>
        {msg && <p className={q.ok ? "notice" : "notice err"} role="status">{msg}</p>}
        <label htmlFor="n">Nama lengkap</label><input id="n" name="name" required />
        <label htmlFor="un">Nama pengguna</label><input id="un" name="username" required />
        <label htmlFor="r">Peran</label><select id="r" name="role"><option value="siswa">Siswa</option><option value="guru">Guru</option><option value="admin">Admin</option></select>
        <label htmlFor="pw">Kata sandi awal (min. 8)</label><input id="pw" name="password" type="password" minLength={8} required autoComplete="new-password" />
        <button className="btn">Tambah</button>
      </form>
      <div className="c8"><table className="data"><thead><tr><th>Nama</th><th>Pengguna</th><th>Peran</th><th>Atur ulang sandi</th><th></th></tr></thead><tbody>
        {users.map((u) => (<tr key={u.id}><td>{u.name}</td><td>{u.username}</td><td>{u.role}</td>
          <td><form action={resetPassword} className="row"><input type="hidden" name="id" value={u.id} /><input name="password" type="password" minLength={8} placeholder="Sandi baru" aria-label={`Sandi baru ${u.name}`} style={{ marginBottom: 0 }} autoComplete="new-password" /><button className="btn ghost">Ubah</button></form></td>
          <td><form action={hapusUser}><input type="hidden" name="id" value={u.id} /><button className="linkbtn danger">Hapus</button></form></td></tr>))}
      </tbody></table></div>
    </div>
  );
}
