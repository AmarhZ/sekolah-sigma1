# Sekolah Sigma 1

Next.js 15 (App Router) + TypeScript.

    npm install
    npm run dev      # http://localhost:3000

Aset ilustrasi ada di `public/` (hero-sekolah.svg, peta-sekolah.svg): ganti dengan foto dan peta asli. Isi `[isi ...]` di setiap halaman dan `lib/data.ts` dengan data asli sekolah. Arah desain ada di DESIGN.md.

Panduan deploy lengkap ke Vercel dan Neon ada di `DEPLOY.md`.

## Portal: berita CMS, kelas, presensi, rekap, admin

Data disimpan di **Neon Postgres**. Berkas unggahan (maks. 4 MB) juga disimpan di database, jadi aplikasi bisa dihosting di Vercel atau layanan serverless lain.

1. Buat proyek di https://neon.tech, salin connection string (pilih yang *pooled*).
2. Salin `.env.example` menjadi `.env.local`, isi `DATABASE_URL`, `AUTH_SECRET` (acak dan panjang), dan `NEXT_PUBLIC_SITE_URL`.
3. `npm run dev`. Saat pertama dijalankan, tabel dibuat otomatis dan diisi akun contoh: `admin`, `guru1`, `siswa1`, `siswa2` (sandi `sigma1-demo`, atau nilai `SEED_PASSWORD`). Ganti semua sandi sebelum dipakai sungguhan.

Rekap presensi: menu Presensi, tombol "Rekap kehadiran" (admin juga lewat menu Admin, Rekap). Pilih kelas dan rentang tanggal, lihat ringkasan per siswa dan rincian per pertemuan, lalu unduh CSV yang bisa dibuka di Excel.

Jika situs hanya diakses lewat HTTP biasa (misalnya jaringan lokal sekolah), set `ALLOW_INSECURE_COOKIE=1`. Lewat internet, gunakan HTTPS dan jangan set nilai ini.
Pembatasan percobaan login disimpan di memori server, jadi di serverless sifatnya hanya pengaman ringan.
