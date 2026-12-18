"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { nav, school } from "@/lib/data";
import { Crest } from "./Art";
import { logout } from "@/app/actions";

export type HeaderUser = { name: string; role: string } | null;

const Chevron = () => (
  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5" /></svg>
);

export default function Header({ user }: { user: HeaderUser }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [sub, setSub] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const active = (href: string) => (href === "/" ? path === "/" : path.startsWith(href.split("#")[0]));

  useEffect(() => { setOpen(false); setSub(null); }, [path]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); setSub(null); } };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("keydown", onKey); };
  }, []);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  const first = user?.name.split(" ")[0];
  const portal = user ? (
    <>
      <span>Halo, {first}</span>
      <Link href="/kelas">Kelas</Link>
      <Link href="/presensi">Presensi</Link>
      {user.role === "admin" && <Link href="/admin">Admin</Link>}
      <form action={logout}><button className="linkbtn-inline" type="submit">Keluar</button></form>
    </>
  ) : (
    <Link href="/masuk">Masuk portal</Link>
  );

  return (
    <header className={scrolled ? "site-header scrolled" : "site-header"}>
      <div className="topbar">
        <div className="container topbar-in">
          <span>{school.hours} · {school.phone}</span>
          <span className="topbar-links">{portal}</span>
        </div>
      </div>
      <div className="container bar">
        <Link href="/" className="brand">
          <Crest size={40} />
          <span className="brand-text"><b>{school.name}</b><small>{school.tagline}</small></span>
        </Link>
        <button className="menu-btn" aria-expanded={open} aria-controls="main-nav" aria-label={open ? "Tutup menu" : "Buka menu"} onClick={() => setOpen(true)}>
          <span className="burger" aria-hidden="true"><i /><i /><i /></span>
        </button>
        <div className={open ? "backdrop open" : "backdrop"} onClick={() => setOpen(false)} aria-hidden="true" />
        <nav id="main-nav" aria-label="Utama" className={open ? "nav open" : "nav"}>
          <div className="drawer-head">
            <span className="brand-text"><b>{school.name}</b><small>{school.tagline}</small></span>
            <button className="close-btn" aria-label="Tutup menu" onClick={() => setOpen(false)}>
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="m3 3 12 12M15 3 3 15" /></svg>
            </button>
          </div>
          <ul>
            {nav.map((item) => {
              const has = !!item.children;
              const isOpen = sub === item.href;
              const cls = [has && "has-sub", isOpen && "open", item.href === "/spmb" && "is-cta"].filter(Boolean).join(" ");
              return (
                <li key={item.href} className={cls || undefined}>
                  <div className="row-link">
                    <Link href={item.href} aria-current={active(item.href) ? "page" : undefined}>{item.label}</Link>
                    {has && (
                      <button className="chev" aria-expanded={isOpen} aria-label={`Submenu ${item.label}`} onClick={() => setSub(isOpen ? null : item.href)}><Chevron /></button>
                    )}
                  </div>
                  {has && (
                    <ul className="mega">
                      {item.children!.map((c) => (
                        <li key={c.href}><Link href={c.href}><strong>{c.label}</strong>{c.desc && <small>{c.desc}</small>}</Link></li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
          <div className="drawer-foot">
            <div className="drawer-portal">{portal}</div>
            <p>{school.hours}</p>
            <p>{school.phone}</p>
          </div>
        </nav>
      </div>
    </header>
  );
}
