import Link from "next/link";
import { Icon } from "./Art";

export default function Cta({ title, text, href = "/spmb", label, omr = false }: { title: string; text: string; href?: string; label: string; omr?: boolean }) {
  return (
    <section className="section navy cta">
      {omr && (
        <svg className="omr" aria-hidden="true">
          <defs><pattern id="omr" width="30" height="30" patternUnits="userSpaceOnUse"><circle cx="15" cy="15" r="8" fill="none" stroke="#fff" strokeOpacity=".12" /></pattern></defs>
          <rect width="100%" height="100%" fill="url(#omr)" />
        </svg>
      )}
      <Icon name="cap" className="cap" />
      <div className="container grid">
        <h2 className="c7">{title}</h2>
        <div className="c5"><p>{text}</p><Link className="btn light" href={href}>{label}</Link></div>
      </div>
    </section>
  );
}
