import type { Club } from "@/lib/clubs";

// Shows the club's logo when we have one (from the EuroLeague sync or an admin upload).
// Otherwise draws a plain badge with the club's code.
export default function Crest({ src, club, name, size = 40 }: { src?: string | null; club?: Club; name?: string; size?: number }) {
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img className="crest" src={src} alt="" width={size} height={size} loading="lazy" style={{ ["--cp" as string]: `${Math.max(2, Math.round(size * 0.12))}px` }} />;
  }
  const code = club?.short ?? (name ?? "?").replace(/[^A-Za-zÀ-ž]/g, "").slice(0, 3).toUpperCase();
  return (
    <span className="crest badge" style={{ width: size, height: size, fontSize: Math.max(10, size * 0.32), borderColor: club?.colors[0] === "#ffffff" ? club.colors[1] : club?.colors[0] }} aria-hidden="true">{code}</span>
  );
}
