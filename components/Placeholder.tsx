export default function Placeholder({ label, ratio = "4 / 3" }: { label: string; ratio?: string }) {
  return (
    <figure className="ph" style={{ aspectRatio: ratio }}>
      <figcaption>{label}</figcaption>
    </figure>
  );
}
