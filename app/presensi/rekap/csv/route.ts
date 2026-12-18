import { getUser } from "@/lib/auth";
import { isUuid } from "@/lib/db";
import { kelasSaya, okDate, rekap, toCsv } from "@/lib/rekap";
import { today } from "@/lib/format";

export async function GET(req: Request) {
  const u = await getUser();
  if (!u || u.role === "siswa") return new Response("Tidak berwenang", { status: 403 });
  const p = new URL(req.url).searchParams;
  const kid = p.get("kelas") ?? "";
  if (!isUuid(kid) || !(await kelasSaya(u)).some((k) => k.id === kid)) return new Response("Tidak ditemukan", { status: 404 });
  const dari = okDate(p.get("dari") ?? undefined, today().slice(0, 8) + "01");
  const sampai = okDate(p.get("sampai") ?? undefined, today());
  return new Response(toCsv(await rekap(kid, dari, sampai)), {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="rekap-presensi-${dari}-${sampai}.csv"` },
  });
}
