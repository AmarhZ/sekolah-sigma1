export const today = () => new Date().toISOString().slice(0, 10);
export const fmtDate = (iso: string) =>
  new Date(iso.length === 10 ? iso + "T00:00:00" : iso).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
export const slugify = (t: string) =>
  t.toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/\s+/g, "-").slice(0, 60) || "berita";
