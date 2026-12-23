import { randomBytes, randomUUID, scryptSync, timingSafeEqual } from "node:crypto";
import { q } from "./pg";
import { DDL } from "./schema";

export type Role = "admin" | "guru" | "siswa";
export type Status = "Hadir" | "Izin" | "Sakit" | "Alpa";
export const STATUSES: Status[] = ["Hadir", "Izin", "Sakit", "Alpa"];
export interface User { id: string; name: string; username: string; hash: string; role: Role }
export interface Kelas { id: string; name: string; subject: string; teacherId: string; studentIds: string[] }
export interface Materi { id: string; kelasId: string; title: string; body: string; file?: string; fileName?: string; at: string }
export interface Tugas { id: string; kelasId: string; title: string; body: string; kind: string; due: string; file?: string; fileName?: string; at: string }
export interface Kumpul { id: string; tugasId: string; studentId: string; text: string; file?: string; fileName?: string; at: string; score?: number; feedback?: string }
export interface Sesi { id: string; kelasId: string; title: string; date: string; code: string; open: boolean; at: string }
export interface Hadir { sesiId: string; studentId: string; status: Status; via: "QR" | "Kode" | "Manual"; at: string }
export interface Berita { id: string; slug: string; title: string; tag: string; excerpt: string; body: string; date: string; published: boolean }
export interface DB { users: User[]; kelas: Kelas[]; materi: Materi[]; tugas: Tugas[]; kumpul: Kumpul[]; sesi: Sesi[]; hadir: Hadir[]; berita: Berita[] }

export const id = () => randomUUID();
export const isUuid = (v: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);

export function hashPassword(pw: string) {
  const salt = randomBytes(16).toString("hex");
  return `${salt}:${scryptSync(pw, salt, 64).toString("hex")}`;
}
export function verifyPassword(pw: string, stored: string) {
  const [salt, h] = stored.split(":");
  const a = Buffer.from(h, "hex");
  const b = scryptSync(pw, salt, 64);
  return a.length === b.length && timingSafeEqual(a, b);
}

/* ---------- inisialisasi: buat tabel dan isi data contoh sekali saja ---------- */
async function seed() {
  if (process.env.NODE_ENV === "production" && !process.env.SEED_PASSWORD)
    throw new Error("SEED_PASSWORD wajib diisi di production agar akun awal tidak memakai sandi bawaan");
  const pw = process.env.SEED_PASSWORD ?? "sigma1-demo";
  const mk = (name: string, username: string, role: Role) => ({ id: id(), name, username, role });
  const us = [mk("Administrator", "admin", "admin"), mk("Guru Contoh", "guru1", "guru"), mk("Siswa Contoh Satu", "siswa1", "siswa"), mk("Siswa Contoh Dua", "siswa2", "siswa")];
  const ins: { id: string }[] = [];
  for (const u of us) ins.push(...(await q<{ id: string }>("INSERT INTO users(id,name,username,hash,role) VALUES($1,$2,$3,$4,$5) ON CONFLICT (username) DO NOTHING RETURNING id", [u.id, u.name, u.username, hashPassword(pw), u.role])));
  if (ins.length === us.length) {
    const kid = id();
    await q("INSERT INTO kelas(id,name,subject,teacher_id) VALUES($1,'Kelas Contoh','[Mata pelajaran]',$2)", [kid, us[1].id]);
    for (const s of us.slice(2)) await q("INSERT INTO kelas_siswa(kelas_id,user_id) VALUES($1,$2)", [kid, s.id]);
  }
  const day = new Date().toISOString().slice(0, 10);
  const b: [string, string, string][] = [
    ["Berita", "[Judul berita utama sekolah]", "Ringkasan dua kalimat tentang kegiatan atau capaian sekolah. Ganti dengan berita sebenarnya."],
    ["Pengumuman", "[Judul pengumuman untuk orang tua]", "Isi pengumuman singkat: apa yang berubah, untuk siapa, dan mulai kapan."],
    ["Kegiatan", "[Judul laporan kegiatan siswa]", "Laporan kegiatan: siapa yang terlibat, di mana, dan apa hasilnya."],
    ["Berita", "[Judul berita prestasi atau lomba]", "Tulis nama lomba, tingkat, dan nama siswa hanya setelah datanya terverifikasi."],
  ];
  for (const [i, [tag, title, ex]] of b.entries())
    await q("INSERT INTO berita(id,slug,title,tag,excerpt,body,date,published) VALUES($1,$2,$3,$4,$5,$5,$6,true) ON CONFLICT (slug) DO NOTHING", [id(), `contoh-${i + 1}`, title, tag, ex, day]);
}
async function init() {
  const [r] = await q<{ t: string | null; s: number }>(
    "SELECT to_regclass('public.users')::text AS t, (SELECT count(*) FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'berkas' AND column_name = 'owner')::int AS s");
  if (!r?.t) for (const s of DDL) await q(s);
  else if (!r.s) {
    // migrasi dari versi lama: berkas boleh disimpan di penyimpanan objek
    await q("ALTER TABLE berkas ALTER COLUMN data DROP NOT NULL");
    await q("ALTER TABLE berkas ADD COLUMN IF NOT EXISTS storage text NOT NULL DEFAULT 'db'");
    await q("ALTER TABLE berkas ADD COLUMN IF NOT EXISTS size int");
    await q("ALTER TABLE berkas ADD COLUMN IF NOT EXISTS owner uuid");
    await q("UPDATE berkas SET size = octet_length(data) WHERE size IS NULL");
  }
  const [c] = await q<{ n: number }>("SELECT count(*)::int AS n FROM users");
  if (!c.n) await seed();
}
const g = globalThis as { __dbReady?: Promise<void> };
export function ready() {
  return (g.__dbReady ??= init().catch((e) => { g.__dbReady = undefined; throw e; }));
}
export async function sql<T = Record<string, unknown>>(text: string, params: unknown[] = []) {
  await ready();
  return q<T>(text, params);
}

/* ---------- pembacaan data (hanya tabel yang diminta) ---------- */
const SELECTS: Record<keyof DB, string> = {
  users: `SELECT id, name, username, role, '' AS hash FROM users ORDER BY name`,
  kelas: `SELECT k.id, k.name, k.subject, k.teacher_id AS "teacherId", ARRAY(SELECT ks.user_id::text FROM kelas_siswa ks WHERE ks.kelas_id = k.id)::text[] AS "studentIds" FROM kelas k ORDER BY k.name`,
  materi: `SELECT id, kelas_id AS "kelasId", title, body, file_id::text AS file, file_name AS "fileName", at FROM materi`,
  tugas: `SELECT id, kelas_id AS "kelasId", title, body, kind, due, file_id::text AS file, file_name AS "fileName", at FROM tugas`,
  kumpul: `SELECT id, tugas_id AS "tugasId", student_id AS "studentId", text, file_id::text AS file, file_name AS "fileName", at, score, feedback FROM kumpul`,
  sesi: `SELECT id, kelas_id AS "kelasId", title, date, code, open, at FROM sesi`,
  hadir: `SELECT sesi_id AS "sesiId", student_id AS "studentId", status, via, at FROM hadir`,
  berita: `SELECT id, slug, title, tag, excerpt, body, date, published FROM berita`,
};
const clean = <T>(rows: Record<string, unknown>[]) =>
  rows.map((r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, v ?? undefined]))) as T[];

/** Muat tabel yang disebut saja. Tanpa argumen: semua tabel. */
export async function load(...parts: (keyof DB)[]): Promise<DB> {
  const keys = (parts.length ? parts : Object.keys(SELECTS)) as (keyof DB)[];
  const out: DB = { users: [], kelas: [], materi: [], tugas: [], kumpul: [], sesi: [], hadir: [], berita: [] };
  await Promise.all(keys.map(async (k) => { (out[k] as unknown[]) = clean(await sql(SELECTS[k])); }));
  return out;
}
export const latestBerita = async (n: number) =>
  clean<Berita>(await sql(`SELECT id, slug, title, tag, excerpt, body, date, published FROM berita WHERE published ORDER BY date DESC, id LIMIT $1`, [n]));
