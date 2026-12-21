import { objectStorageReady, storageStats } from "@/lib/storage";
import { pindahBerkas } from "@/app/actions";

const mb = (b: number) => (b / 1024 / 1024).toLocaleString("id-ID", { maximumFractionDigits: 1 });

export default async function AdminBerkas({ searchParams }: { searchParams: Promise<{ pindah?: string; e?: string }> }) {
  const q = await searchParams;
  const stats = await storageStats();
  const get = (k: string) => stats.find((s) => s.storage === k) ?? { n: 0, bytes: 0 };
  const db = get("db"), s3 = get("s3");
  const ready = objectStorageReady();
  return (
    <div className="grid">
      <div className="c6 panel">
        <h2 style={{ fontSize: "1.3rem", marginBottom: 12 }}>Penyimpanan berkas</h2>
        {q.pindah && <p className="notice" role="status">{q.pindah} berkas dipindahkan ke penyimpanan objek.</p>}
        {q.e && <p className="notice err" role="alert">Pemindahan gagal. Periksa variabel S3_* dan izin bucket, lalu coba lagi.</p>}
        <p>Penyimpanan objek: <span className={ready ? "badge Hadir" : "badge Alpa"}>{ready ? "Aktif" : "Belum dikonfigurasi"}</span></p>
        <table className="data"><thead><tr><th>Lokasi</th><th>Jumlah</th><th>Ukuran</th></tr></thead><tbody>
          <tr><td>Database (Neon)</td><td>{db.n}</td><td>{mb(db.bytes)} MB</td></tr>
          <tr><td>Penyimpanan objek</td><td>{s3.n}</td><td>{mb(s3.bytes)} MB</td></tr>
        </tbody></table>
      </div>
      <div className="c6 panel">
        <h3>Pindahkan berkas lama</h3>
        <p className="muted">Berkas yang diunggah sebelum penyimpanan objek aktif masih ada di database dan ikut memakan kuota. Tombol ini memindahkan 10 berkas setiap kali ditekan. Ulangi sampai jumlah di database menjadi 0.</p>
        <form action={pindahBerkas}><button className="btn" disabled={!ready || db.n === 0}>Pindahkan 10 berkas</button></form>
        {!ready && <p className="muted">Isi variabel S3_* di pengaturan hosting dan Redeploy untuk mengaktifkan.</p>}
      </div>
    </div>
  );
}
