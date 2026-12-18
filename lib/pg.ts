import { neon } from "@neondatabase/serverless";

let client: ReturnType<typeof neon> | undefined;

/** Satu-satunya titik akses ke Neon Postgres. Selalu gunakan parameter ($1, $2), jangan menyambung string. */
export async function q<T = Record<string, unknown>>(text: string, params: unknown[] = []): Promise<T[]> {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL belum diisi (lihat .env.example)");
  client ??= neon(url);
  return (await client.query(text, params)) as T[];
}
