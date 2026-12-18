import Link from "next/link";
import { nav, school } from "@/lib/data";
import { Crest } from "./Art";

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container grid foot">
        <div className="c5">
          <div className="foot-brand"><Crest light size={52} /><p className="foot-name">{school.name}</p></div>
          <p>{school.address}</p>
          <p>{school.phone}</p>
          <p><a href={`mailto:${school.email}`}>{school.email}</a></p>
          <p>{school.hours}</p>
        </div>
        <ul className="c4 foot-links">
          {nav.map((n) => (<li key={n.href}><Link href={n.href}>{n.label}</Link></li>))}
        </ul>
        <p className="c3 foot-note">Hak cipta {new Date().getFullYear()} {school.name}.</p>
      </div>
    </footer>
  );
}
