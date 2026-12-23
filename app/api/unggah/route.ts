import { getUser } from "@/lib/auth";
import { objectStorageReady, presignUpload } from "@/lib/storage";

const err = (error: string, status: number) => Response.json({ error }, { status });

export async function POST(req: Request) {
  const u = await getUser();
  if (!u) return err("Masuk dulu", 401);
  const o = req.headers.get("origin");
  if (o && new URL(o).host !== req.headers.get("host")) return err("Asal permintaan tidak valid", 403);
  if (!objectStorageReady()) return err("Unggahan langsung tidak aktif", 400);
  const b = (await req.json().catch(() => null)) as { name?: unknown; size?: unknown } | null;
  if (!b || typeof b.name !== "string" || typeof b.size !== "number") return err("Data tidak lengkap", 400);
  try {
    return Response.json(await presignUpload(u.id, b.name, b.size));
  } catch (e) {
    return err((e as Error).message, 400);
  }
}
