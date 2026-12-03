import type { Club } from "@/lib/clubs";

// Our own drawn badge: a shield in the club's colours with its three-letter code.
// Not an official crest.
export default function Crest({ club, name, size = 40, logo }: { club?: Club; name?: string; size?: number; logo?: string }) {
  if (logo) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={logo} alt="" width={size} height={size} style={{ objectFit: "contain", flex: "none" }} />;
  }
  const [main, trim] = club?.colors ?? ["#5b544d", "#ffffff"];
  const code = club?.short ?? (name ?? "?").replace(/[^A-Za-z]/g, "").slice(0, 3).toUpperCase();
  const light = isLight(main);
  return (
    <svg width={size} height={size * 1.15} viewBox="0 0 40 46" aria-hidden="true" style={{ flex: "none" }}>
      <path d="M20 1 38 6v16c0 12-8 19-18 23C10 41 2 34 2 22V6Z" fill={main} stroke={light ? "#1a0d05" : trim} strokeWidth="2.5" />
      <path d="M2 30h36" stroke={trim} strokeWidth="3" opacity=".9" />
      <text x="20" y="24" textAnchor="middle" fontFamily="'Barlow Condensed',sans-serif" fontWeight="800" fontSize="13" fill={light ? "#1a0d05" : "#ffffff"}>{code}</text>
    </svg>
  );
}

function isLight(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  const r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  return 0.299 * r + 0.587 * g + 0.114 * b > 170;
}
