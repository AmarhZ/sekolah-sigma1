import { Icon, IconName } from "./Art";

export default function PageHead({ title, lead, icon }: { title: string; lead: string; icon: IconName }) {
  return (
    <section className="page-head">
      <Icon name={icon} className="head-icon" />
      <div className="container grid">
        <h1 className="c8">{title}</h1>
        <p className="lead c7">{lead}</p>
      </div>
    </section>
  );
}
