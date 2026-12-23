"use client";
import { useEffect, useRef, useState } from "react";

type St = { s: "idle" | "up" | "ok" | "err"; pct: number; name: string; fid: string; msg: string };
const IDLE: St = { s: "idle", pct: 0, name: "", fid: "", msg: "" };

/**
 * Bidang berkas. Jika `direct` aktif, berkas dikirim langsung dari browser ke penyimpanan objek lewat URL
 * bertanda tangan, dan formulir hanya membawa `berkasId`. Jika tidak, berkas ikut terkirim bersama formulir.
 */
export default function FileField({ id, direct, maxMb }: { id: string; direct: boolean; maxMb: number }) {
  const [st, setSt] = useState<St>(IDLE);
  const guard = useRef<HTMLInputElement>(null);
  useEffect(() => { guard.current?.setCustomValidity(st.s === "up" ? "Tunggu sampai berkas selesai diunggah" : ""); }, [st.s]);

  async function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!direct) return;
    if (!f) { setSt(IDLE); return; }
    if (f.size > maxMb * 1048576) { setSt({ ...IDLE, s: "err", name: f.name, msg: `Ukuran maksimal ${maxMb} MB.` }); e.target.value = ""; return; }
    setSt({ ...IDLE, s: "up", name: f.name });
    try {
      const r = await fetch("/api/unggah", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: f.name, size: f.size }) });
      const j = (await r.json().catch(() => ({}))) as { id?: string; url?: string; error?: string };
      if (!r.ok || !j.id || !j.url) throw new Error(j.error || "Gagal menyiapkan unggahan.");
      await new Promise<void>((ok, fail) => {
        const x = new XMLHttpRequest();
        x.open("PUT", j.url!);
        x.upload.onprogress = (ev) => { if (ev.lengthComputable) setSt((p) => ({ ...p, pct: Math.round((ev.loaded / ev.total) * 100) })); };
        x.onload = () => (x.status >= 200 && x.status < 300 ? ok() : fail(new Error(`Penyimpanan menolak unggahan (kode ${x.status}).`)));
        x.onerror = () => fail(new Error("Tidak bisa terhubung ke penyimpanan. Periksa pengaturan CORS bucket."));
        x.send(f);
      });
      setSt({ s: "ok", pct: 100, name: f.name, fid: j.id, msg: "" });
    } catch (err) {
      setSt({ ...IDLE, s: "err", name: f.name, msg: (err as Error).message });
      e.target.value = "";
    }
  }

  return (
    <div className="filefield">
      <input id={id} type="file" onChange={pick} name={direct ? undefined : "berkas"} aria-describedby={`${id}-st`} />
      {direct && st.fid && <input type="hidden" name="berkasId" value={st.fid} />}
      {direct && <input ref={guard} className="guard" tabIndex={-1} aria-hidden="true" required={st.s === "up"} value="" readOnly />}
      <div id={`${id}-st`} className="ff-status" aria-live="polite">
        {st.s === "up" && (<><span className="ff-bar" aria-hidden="true"><i style={{ width: `${st.pct}%` }} /></span>Mengunggah {st.name}: {st.pct}%</>)}
        {st.s === "ok" && <span className="ff-ok">Terunggah: {st.name}</span>}
        {st.s === "err" && <span className="ff-err" role="alert">{st.msg}</span>}
      </div>
    </div>
  );
}
