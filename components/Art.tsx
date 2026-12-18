export type IconName = "school" | "book" | "flask" | "sprout" | "people" | "news" | "pencil" | "cam" | "mail" | "cap" | "check" | "cal";

const paths: Record<IconName, React.ReactNode> = {
  school: <path d="M3 21h18M5 21V10l7-5 7 5v11M9 21v-6h6v6M12 5V2h3" />,
  book: <path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19V5M9 7h6" />,
  flask: <path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M8 15h8" />,
  sprout: <path d="M12 21v-8M12 13c0-4 3-6 7-6 0 4-3 6-7 6zM12 15c0-3-2-5-6-5 0 3 2 5 6 5z" />,
  people: <><circle cx="9" cy="8" r="3" /><circle cx="17" cy="9" r="2.5" /><path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6M15 14.5c3 0 6 2 6 5.5" /></>,
  news: <path d="M4 4h13v16H6a2 2 0 0 1-2-2zM17 8h3v10a2 2 0 0 1-2 2M7 8h7M7 12h7M7 16h4" />,
  pencil: <path d="M4 20l1-5L16 4l4 4L9 19zM14 6l4 4" />,
  cam: <><rect x="3" y="5" width="18" height="14" rx="2" /><circle cx="12" cy="12" r="3.5" /><path d="M8 5l1.5-2h5L16 5" /></>,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></>,
  cap: <path d="M2 9l10-5 10 5-10 5zM6 11v5c0 1.5 3 3 6 3s6-1.5 6-3v-5M22 9v6" />,
  check: <path d="M5 12.5l4.5 4.5L19 7" />,
  cal: <path d="M4 6h16v14H4zM4 10h16M8 3v5M16 3v5" />,
};

export function Icon({ name, className, size }: { name: IconName; className?: string; size?: number }) {
  return (
    <svg className={className} viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
  );
}

export function Crest({ light = false, size = 40 }: { light?: boolean; size?: number }) {
  const c = light ? { s: "#fff", l: "#1F5BD8", t: "#0B2A5B", b: "#1F5BD8" } : { s: "#0B2A5B", l: "#9db6e6", t: "#fff", b: "#9db6e6" };
  return (
    <svg width={size * 0.91} height={size} viewBox="0 0 40 44" role="img" aria-label="Lambang Sekolah Sigma 1" style={{ flex: "none" }}>
      <path d="M20 2 37 8v14c0 10-8 17-17 20C11 39 3 32 3 22V8z" fill={c.s} />
      <path d="M20 6 33 10.5V22c0 7.5-6 13-13 16-7-3-13-8.5-13-16V10.5z" fill="none" stroke={c.l} strokeWidth="1" />
      <text x="20" y="25" textAnchor="middle" fontFamily="var(--font), sans-serif" fontWeight="700" fontSize="14" fill={c.t}>Σ1</text>
      <path d="M12 30c3-1.5 5-1.5 8 0 3-1.5 5-1.5 8 0v3c-3-1.5-5-1.5-8 0-3-1.5-5-1.5-8 0z" fill={c.b} />
    </svg>
  );
}
