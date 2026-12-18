export type NavItem = { label: string; href: string; children?: { label: string; href: string; desc?: string }[] };

export const school = {
  name: "Sekolah Sigma 1",
  tagline: "[Jenjang] · [Kota]",
  address: "[isi alamat lengkap sekolah]",
  phone: "[isi nomor telepon]",
  email: "info@sigma1.sch.id",
  hours: "Senin–Jumat, 07.00–15.00",
};

export const nav: NavItem[] = [
  { label: "Beranda", href: "/" },
  { label: "Profil Sekolah", href: "/profil", children: [
    { label: "Sambutan kepala sekolah", href: "/profil#sambutan", desc: "Pesan dan arah dari kepala sekolah" },
    { label: "Visi dan misi", href: "/profil#visi-misi", desc: "Tujuan dan nilai yang kami pegang" },
    { label: "Sejarah", href: "/profil#sejarah", desc: "Perjalanan sekolah dari awal" },
    { label: "Fasilitas", href: "/profil#fasilitas", desc: "Ruang belajar dan sarana" },
  ]},
  { label: "Berita dan Informasi", href: "/berita", children: [
    { label: "Berita terbaru", href: "/berita", desc: "Kabar kegiatan dan capaian" },
    { label: "Pengumuman", href: "/berita#pengumuman", desc: "Informasi resmi untuk orang tua" },
    { label: "Agenda sekolah", href: "/berita#agenda", desc: "Jadwal acara terdekat" },
  ]},
  { label: "Akademik", href: "/akademik", children: [
    { label: "Kurikulum", href: "/akademik#kurikulum", desc: "Cara belajar dan mata pelajaran" },
    { label: "Program unggulan", href: "/akademik#program", desc: "Program khas sekolah" },
    { label: "Ekstrakurikuler", href: "/akademik#ekskul", desc: "Kegiatan di luar kelas" },
    { label: "Kalender akademik", href: "/akademik#kalender", desc: "Tanggal penting tahun ajaran" },
  ]},
  { label: "SPMB", href: "/spmb", children: [
    { label: "Alur pendaftaran", href: "/spmb#alur", desc: "Dari mendaftar sampai daftar ulang" },
    { label: "Syarat", href: "/spmb#syarat", desc: "Berkas yang perlu disiapkan" },
    { label: "Jadwal", href: "/spmb#jadwal", desc: "Tanggal pendaftaran dan seleksi" },
    { label: "Pertanyaan umum", href: "/spmb#faq", desc: "Jawaban untuk pertanyaan orang tua" },
  ]},
  { label: "Galeri", href: "/galeri" },
  { label: "Kontak", href: "/kontak" },
];

export const news = [
  { slug: "contoh-1", date: "[isi tanggal]", tag: "Berita", title: "[Judul berita utama sekolah]", excerpt: "Ringkasan dua kalimat tentang kegiatan atau capaian sekolah. Ganti dengan berita sebenarnya." },
  { slug: "contoh-2", date: "[isi tanggal]", tag: "Pengumuman", title: "[Judul pengumuman untuk orang tua]", excerpt: "Isi pengumuman singkat: apa yang berubah, untuk siapa, dan mulai kapan." },
  { slug: "contoh-3", date: "[isi tanggal]", tag: "Kegiatan", title: "[Judul laporan kegiatan siswa]", excerpt: "Laporan kegiatan: siapa yang terlibat, di mana, dan apa hasilnya." },
  { slug: "contoh-4", date: "[isi tanggal]", tag: "Berita", title: "[Judul berita prestasi atau lomba]", excerpt: "Tulis nama lomba, tingkat, dan nama siswa hanya setelah datanya terverifikasi." },
];
