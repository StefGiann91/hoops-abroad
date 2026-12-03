"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  ["/scores", "Scores"],
  ["/standings", "Standings"],
  ["/clubs", "Clubs"],
  ["/history", "History"],
  ["/start-here", "Start here"],
  ["/watch", "Watch"],
] as const;

export function Logo() {
  return (
    <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
      <circle cx="13" cy="13" r="12" fill="#1a0d05" />
      <path d="M1.5 13h23M13 1.5v23M5 4.5c4 4 4 13 0 17M21 4.5c-4 4-4 13 0 17" stroke="#e8591a" strokeWidth="1.6" fill="none" />
    </svg>
  );
}

export default function Nav() {
  const path = usePathname();
  return (
    <nav className="top" aria-label="Main">
      <div className="wrap">
        <Link className="logo" href="/"><Logo />Hoops Abroad</Link>
        <div className="links">
          {LINKS.map(([href, label]) => (
            <Link key={href} href={href} aria-current={path === href || path.startsWith(href + "/") ? "page" : undefined}>{label}</Link>
          ))}
        </div>
      </div>
    </nav>
  );
}
