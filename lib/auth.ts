import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createHmac, timingSafeEqual } from "node:crypto";
import { Role, User, sql } from "./db";

function secret() {
  const s = process.env.AUTH_SECRET;
  if (!s && process.env.NODE_ENV === "production") throw new Error("AUTH_SECRET wajib diisi di production");
  return s ?? "dev-only-secret";
}
const sign = (v: string) => createHmac("sha256", secret()).update(v).digest("base64url");

export async function startSession(userId: string) {
  const v = `${userId}.${Date.now() + 7 * 864e5}`;
  (await cookies()).set("sid", `${v}.${sign(v)}`, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production" && process.env.ALLOW_INSECURE_COOKIE !== "1", path: "/", maxAge: 7 * 86400 });
}
export async function endSession() { (await cookies()).delete("sid"); }

export async function getUser(): Promise<User | null> {
  const c = (await cookies()).get("sid")?.value;
  if (!c) return null;
  const i = c.lastIndexOf(".");
  const v = c.slice(0, i);
  const a = Buffer.from(c.slice(i + 1));
  const b = Buffer.from(sign(v));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  const [uid, exp] = v.split(".");
  if (Number(exp) < Date.now()) return null;
  const [u] = await sql<User>("SELECT id, name, username, role, '' AS hash FROM users WHERE id = $1", [uid]);
  return u ?? null;
}

export async function requireUser(roles?: Role[], next = "/"): Promise<User> {
  const u = await getUser();
  if (!u) redirect(`/masuk?next=${encodeURIComponent(next)}`);
  if (roles && !roles.includes(u.role)) redirect("/");
  return u;
}
