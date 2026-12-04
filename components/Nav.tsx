"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const LINKS = [
  ["/updates", "Updates"],
  ["/scores", "Results"],
  ["/standings", "Standings"],
  ["/clubs", "Clubs"],
  ["/history", "History"],
  ["/start-here", "Guide"],
] as const;

export function Logo() {
  return (
    <svg width="24" height="24" viewBox="0 0 26 26" aria-hidden="true">
      <circle cx="13" cy="13" r="12" fill="var(--accent)" />
      <path d="M1.5 13h23M13 1.5v23M5 4.5c4 4 4 13 0 17M21 4.5c-4 4-4 13 0 17" stroke="#070b16" strokeWidth="1.6" fill="none" />
    </svg>
  );
}

export default function Nav({ user }: { user: { name: string; role: string } | null }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  const on = (h: string) => (path === h || path.startsWith(h + "/") ? "page" : undefined);
  return (
    <header className="nav">
      <div id="progress" aria-hidden="true" />
      <div className="wrap navrow">
        <Link className="logo" href="/"><Logo /><span>Hoops Abroad</span></Link>
        <button className="search" type="button" onClick={() => dispatchEvent(new Event("open-search"))} aria-label="Search the site">
          <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" /><path d="m20 20-4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
          <span>Search</span><kbd>⌘K</kbd>
        </button>
        <button className="menu" type="button" aria-expanded={open} aria-controls="navlinks" onClick={() => setOpen(!open)}>{open ? "Close" : "Menu"}</button>
        <nav id="navlinks" className={open ? "links open" : "links"} aria-label="Main">
          {LINKS.map(([h, l]) => <Link key={h} href={h} aria-current={on(h)}>{l}</Link>)}
          <span className="sep" />
          {user ? (
            <>
              {user.role === "admin" && <Link href="/admin" aria-current={on("/admin")}>Admin</Link>}
              <Link href="/account" aria-current={on("/account")}>{user.name || "Account"}</Link>
            </>
          ) : (
            <>
              <Link href="/login" aria-current={on("/login")}>Sign in</Link>
              <Link href="/signup" className="pill">Join free</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
