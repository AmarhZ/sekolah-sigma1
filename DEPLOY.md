# Panduan deploy: Vercel + Neon Postgres

Waktu yang dibutuhkan sekitar 30 menit. Semua langkah di bawah memakai dashboard web, tanpa perlu server sendiri.

## 0. Cek dulu sebelum mulai

- **Paket Vercel.** Paket gratis (Hobby) dibatasi untuk pemakaian pribadi non-komersial. Sekolah swasta atau yang memungut biaya bisa dianggap komersial. Kalau ragu, tanyakan ke dukungan Vercel atau pakai paket Pro. Alternatifnya, jalankan di server Node sendiri (bagian 7).
- **Paket Neon gratis** (per proyek, angka saat panduan ini ditulis, cek neon.com/pricing): 100 CU-jam komputasi per bulan, penyimpanan 1 GB, komputasi tidur setelah 5 menit tanpa aktivitas. Permintaan pertama setelah sepi bisa terasa lebih lambat.
- **Berkas unggahan** secara bawaan disimpan di database, jadi ikut memakai kuota 1 GB Neon (dengan batas 4 MB per berkas, sekitar 250 berkas penuh sudah memakan 1 GB). Disarankan memakai penyimpanan objek (bagian 3b) supaya kuota database tidak cepat habis.
- **Batas ukuran unggahan.** Vercel membatasi kiriman lewat server sekitar 4,5 MB, jadi tanpa R2 batas di aplikasi ini 4 MB. Dengan R2 aktif (bagian 3b), berkas dikirim langsung dari browser ke bucket sehingga batasnya 25 MB (ubah dengan `MAX_UPLOAD_MB`).

## 1. Siapkan kode di GitHub

1. Buat repositori **privat** di GitHub.
2. Dari folder proyek: `git init`, `git add .`, `git commit -m "awal"`, lalu hubungkan dan `git push` ke repositori itu.
3. Pastikan `.env.local` tidak ikut terunggah. File `.gitignore` sudah mengecualikannya.

## 2. Buat database di Neon

1. Daftar di neon.com, lalu buat proyek baru.
2. **Region:** pilih yang terdekat dengan pengguna, misalnya Singapore (aws-ap-southeast-1).
3. Buka tombol **Connect** di Neon Console, pilih branch `main`, database, dan role, lalu **aktifkan Connection pooling**. Salin *connection string* yang hostnya mengandung `-pooler`. Bentuknya:
   `postgresql://pengguna:sandi@ep-xxxx-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require`
4. Simpan string ini seperti kata sandi. Jangan ditempel di chat atau repositori.

Tabel tidak perlu dibuat manual. Aplikasi membuatnya sendiri saat pertama kali dibuka.

## 3. Buat proyek di Vercel

1. Masuk ke vercel.com dengan akun GitHub, pilih **Add New, Project**, lalu impor repositori tadi. Framework Next.js terdeteksi otomatis.
2. Sebelum menekan Deploy, buka **Environment Variables** dan isi:

| Nama | Isi |
| --- | --- |
| `DATABASE_URL` | connection string pooled dari Neon |
| `AUTH_SECRET` | teks acak panjang, misalnya hasil `openssl rand -base64 32` |
| `SEED_PASSWORD` | sandi awal yang **kuat** untuk akun contoh (wajib di production) |
| `NEXT_PUBLIC_SITE_URL` | alamat situs, misalnya `https://sigma1.vercel.app` (dipakai pada kode QR presensi) |

3. Tekan **Deploy**.
4. Setelah proyek ada, buka **Settings, Functions, Function Region** dan pilih region terdekat dengan database Neon (untuk Singapore, pilih Singapore). Ini mengurangi jeda antara aplikasi dan database. Lakukan **Redeploy** setelah mengubahnya.

Alternatif: Vercel punya integrasi Neon di Marketplace yang mengisi `DATABASE_URL` otomatis. Cara manual di atas lebih mudah dipahami dan tagihannya tetap di Neon.

> `NEXT_PUBLIC_SITE_URL` ikut tertanam saat build. Kalau alamat situs berubah (misalnya setelah memasang domain sendiri), ubah nilainya lalu Redeploy, kalau tidak kode QR menunjuk alamat lama.

## 3b. Penyimpanan berkas di Cloudflare R2 (disarankan)

Dengan variabel `S3_*` terisi, berkas baru disimpan di penyimpanan objek yang kompatibel S3 (diuji dengan R2; AWS S3 dan MinIO memakai antarmuka yang sama). Tanpa variabel itu, berkas tetap masuk ke database. Paket gratis Cloudflare R2 (Standard storage, saat panduan ini ditulis, cek developers.cloudflare.com/r2/pricing): 10 GB-bulan penyimpanan, 1 juta operasi tulis dan 10 juta operasi baca per bulan, dan tanpa biaya egress. Cloudflare dapat meminta metode pembayaran saat mengaktifkan R2, cek di dashboard.

1. Dashboard Cloudflare, **R2 Object Storage, Create bucket**. Beri nama, misalnya `sigma1-berkas`. **Jangan aktifkan akses publik.** Bucket harus privat.
2. Di halaman R2, buka **Manage API Tokens, Create API token**. Pilih izin **Object Read & Write** dan batasi hanya ke bucket tadi. Salin **Access Key ID** dan **Secret Access Key** (rahasia hanya tampil sekali).
3. Catat **Account ID** (tampil di halaman R2). Alamat endpoint: `https://<ACCOUNT_ID>.r2.cloudflarestorage.com`.
4. Di Vercel, tambahkan variabel berikut lalu **Redeploy**:

| Nama | Isi |
| --- | --- |
| `S3_ENDPOINT` | endpoint R2 di atas |
| `S3_BUCKET` | nama bucket |
| `S3_ACCESS_KEY_ID` | Access Key ID |
| `S3_SECRET_ACCESS_KEY` | Secret Access Key |
| `S3_REGION` | kosongkan untuk R2 (bawaan `auto`). Untuk AWS S3 isi region, misalnya `ap-southeast-1` |

5. **Atur CORS bucket** (wajib untuk unggahan langsung dari browser). Di bucket, buka **Settings, CORS Policy, Add CORS policy**, tab **JSON**, lalu isi dengan alamat situs Anda:

```json
[
  {
    "AllowedOrigins": ["https://alamat-situs-anda"],
    "AllowedMethods": ["PUT"],
    "AllowedHeaders": ["Content-Type"],
    "MaxAgeSeconds": 3600
  }
]
```

   Isi `AllowedOrigins` dengan alamat persis seperti di peramban, tanpa garis miring di akhir. Jika situs punya lebih dari satu alamat (misalnya alamat `vercel.app` dan domain sendiri), tambahkan keduanya. Untuk uji di komputer sendiri tambahkan `"http://localhost:3000"`.
6. Masuk sebagai admin, buka **Admin, Berkas**. Status harus **Aktif**. Dari akun guru, unggah satu materi dengan berkas. Bilah kemajuan akan muncul, lalu jumlah "Penyimpanan objek" bertambah dan objek (berjudul UUID) muncul di bucket.
7. **Memindahkan berkas lama:** kalau sebelumnya sudah ada berkas di database, tekan **Pindahkan 10 berkas** berulang kali sampai jumlah di database menjadi 0. Ruang di Neon dipakai ulang oleh Postgres, tetapi angka penyimpanan di Neon Console bisa tidak langsung turun.

Cara kerja unggahan langsung: browser meminta alamat unggah sementara (berlaku 15 menit) ke aplikasi, mengirim berkas ke bucket dengan alamat itu, lalu formulir hanya membawa kode berkas. Saat formulir dikirim, aplikasi memastikan berkas itu milik pengguna yang sama, belum dipakai di tempat lain, benar-benar sudah terunggah, dan ukurannya tidak melebihi batas. Satu pengguna dibatasi 30 unggahan per jam. Berkas yang tidak pernah dipakai dibersihkan setelah 1 jam.

Catatan:
- Unduhan tetap lewat aplikasi, jadi hak akses (guru, anggota kelas, pemilik jawaban) tetap diperiksa. Jangan membuat bucket publik.
- Jika variabel `S3_*` dikosongkan, aplikasi kembali ke unggahan biasa lewat server (4 MB, disimpan di database).
- `pg_dump` hanya mencadangkan database. Berkas di bucket perlu disalin terpisah (misalnya dengan `rclone sync` ke tempat lain secara berkala).
- Menghapus materi, tugas, atau jawaban juga menghapus berkasnya dari bucket.

## 4. Kunjungan pertama dan pengamanan akun

Saat halaman pertama dibuka, aplikasi membuat tabel dan akun contoh (`admin`, `guru1`, `siswa1`, `siswa2`) dengan sandi dari `SEED_PASSWORD`. Karena situs sudah publik, lakukan ini **segera**:

1. Buka situs, lalu masuk sebagai `admin` dengan `SEED_PASSWORD`.
2. Menu Admin, Pengguna: **buat akun admin pribadi** dengan sandi baru yang kuat.
3. Masuk dengan akun baru itu, lalu **hapus** `guru1`, `siswa1`, `siswa2`, dan akun `admin` bawaan.
4. Buat guru dan siswa sungguhan, lalu atur kelas di Admin, Kelas.
5. Ganti isi berita contoh di Admin, Berita.

## 5. Pasang domain sendiri (opsional)

1. Vercel: **Settings, Domains**, tambahkan domain, lalu ikuti catatan DNS yang ditampilkan Vercel di penyedia domain Anda.
2. Domain `sch.id` umumnya memerlukan verifikasi sekolah lewat penyedia domain. Cek persyaratannya sebelum membeli.
3. Setelah aktif, ubah `NEXT_PUBLIC_SITE_URL` ke alamat baru dan Redeploy.

## 6. Uji setelah deploy

- [ ] Beranda, Berita, dan halaman lain terbuka. Berita tampil dari database.
- [ ] Masuk sebagai guru, buat kelas dan sesi presensi. Pastikan kode QR tampil.
- [ ] Pindai QR dengan ponsel siswa. Alamat di QR harus alamat situs asli (bukan localhost).
- [ ] Siswa bisa absen, mengumpulkan tugas dengan berkas, dan guru bisa memberi nilai.
- [ ] Rekap presensi tampil dan CSV bisa diunduh lalu dibuka di Excel.

## 7. Alternatif: server Node sendiri (VPS)

1. Pasang Node 20 atau lebih baru, lalu isi variabel yang sama di `.env.local`.
2. `npm install`, `npm run build`, `npm start` (gunakan pengelola proses seperti pm2 atau systemd).
3. Pasang HTTPS lewat reverse proxy (misalnya Caddy atau Nginx). Tanpa HTTPS di internet, kuki sesi tidak aman. `ALLOW_INSECURE_COOKIE=1` hanya untuk jaringan lokal sekolah yang memakai HTTP biasa.

## 8. Cadangan dan pemeliharaan

- Cek fitur pemulihan dan riwayat data pada paket Neon Anda di Neon Console, karena jangka waktunya berbeda per paket.
- Buat cadangan berkala sendiri dengan connection string **non-pooled** (matikan toggle pooling di Neon):
  `pg_dump "postgresql://...neon.tech/neondb?sslmode=require" > cadangan-$(date +%F).sql`
- Simpan cadangan di tempat terpisah dari Neon dan Vercel. Jika memakai R2, cadangkan juga isi bucket (lihat 3b).
- Pembatasan percobaan login disimpan di memori server. Di Vercel setiap instans punya hitungannya sendiri, jadi ini hanya pengaman ringan. Gunakan sandi yang kuat.
- Ganti `AUTH_SECRET` akan mengeluarkan semua pengguna dari sesi (mereka perlu masuk ulang). Itu aman dan berguna kalau ada kecurigaan.

## Masalah yang sering muncul

| Gejala | Penyebab dan solusi |
| --- | --- |
| Halaman error 500 saat pertama dibuka | Periksa log Vercel. Pesan "DATABASE_URL belum diisi" berarti variabel belum ada. Pesan "SEED_PASSWORD wajib" berarti isi `SEED_PASSWORD` lalu Redeploy. |
| "AUTH_SECRET wajib diisi" | Isi `AUTH_SECRET` di Vercel lalu Redeploy. |
| Setelah isi `SEED_PASSWORD`, akun tetap tidak bisa masuk | Tabel mungkin sudah terbentuk dengan sandi lain. Reset sandi dari Admin, atau hapus tabel lewat SQL Editor di Neon lalu buka situs lagi. |
| Kode QR menunjuk alamat salah | `NEXT_PUBLIC_SITE_URL` salah atau belum Redeploy. |
| Permintaan pertama lambat | Komputasi Neon tidur setelah 5 menit sepi dan perlu bangun. Wajar di paket gratis. |
| "Tidak bisa terhubung ke penyimpanan" saat unggah | Kebijakan CORS bucket belum diatur atau `AllowedOrigins` tidak sama persis dengan alamat situs (bagian 3b, langkah 5). |
| Unggah berkas gagal | Berkas lebih dari 4 MB, atau variabel `S3_*` salah. Pesan "Penyimpanan objek menolak unggahan (kode 403)" berarti kunci atau izin token salah, kode 404 berarti nama bucket atau endpoint salah. |
| Login berulang kali kembali ke halaman masuk di HTTP | Kuki sesi hanya dikirim lewat HTTPS di production. Pakai HTTPS. |
