"use client";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

export type QuickClub = { key: string; name: string; place: string; short: string; color: string; crest: string | null };

const PAGES = [
  { href: "/updates", name: "Weekly updates", hint: "Write-ups and files from each round" },
  { href: "/scores", name: "Results", hint: "Every score, round by round" },
  { href: "/standings", name: "Standings", hint: "Who is in the playoff places" },
  { href: "/clubs", name: "All clubs", hint: "Map, rosters and history" },
  { href: "/history", name: "Trophy cabinet", hint: "Every European champion" },
  { href: "/start-here", name: "Guide for new fans", hint: "How the EuroLeague works" },
  { href: "/watch", name: "How to watch", hint: "Tip-off times in your time zone" },
  { href: "/rules", name: "Rules", hint: "FIBA vs NBA differences" },
  { href: "/pipeline", name: "Europe to the NBA", hint: "Stars who played here first" },
];

// Site-wide search: press ⌘K / Ctrl+K or "/" anywhere, or use the search button in the header.
export default function CommandK({ clubs }: { clubs: QuickClub[] }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [sel, setSel] = useState(0);
  const router = useRouter();
  const box = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = /input|textarea|select/i.test((e.target as HTMLElement)?.tagName ?? "") || (e.target as HTMLElement)?.isContentEditable;
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) { e.preventDefault(); setOpen(true); }
    };
    const onOpen = () => setOpen(true);
    addEventListener("keydown", onKey);
    addEventListener("open-search", onOpen);
    return () => { removeEventListener("keydown", onKey); removeEventListener("open-search", onOpen); };
  }, []);

  useEffect(() => {
    const d = box.current;
    if (!d) return;
    if (open && !d.open) { d.showModal(); setQ(""); setSel(0); requestAnimationFrame(() => input.current?.focus()); }
    if (!open && d.open) d.close();
  }, [open]);

  const items = useMemo(() => {
    const s = q.trim().toLowerCase();
    const c = clubs.filter((x) => !s || `${x.name} ${x.place} ${x.short}`.toLowerCase().includes(s)).map((x) => ({ href: `/clubs/${x.key}`, name: x.name, hint: x.place, club: x }));
    const p = PAGES.filter((x) => !s || `${x.name} ${x.hint}`.toLowerCase().includes(s)).map((x) => ({ ...x, club: undefined as QuickClub | undefined }));
    return s ? [...c, ...p] : [...p.slice(0, 5), ...c];
  }, [q, clubs]);

  const go = (href: string) => { setOpen(false); router.push(href); };
  const onKeys = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setSel((s) => Math.min(items.length - 1, s + 1)); }
    if (e.key === "ArrowUp") { e.preventDefault(); setSel((s) => Math.max(0, s - 1)); }
    if (e.key === "Enter" && items[sel]) { e.preventDefault(); go(items[sel].href); }
  };
  useEffect(() => { document.getElementById(`ck-${sel}`)?.scrollIntoView({ block: "nearest" }); }, [sel]);

  return (
    <dialog ref={box} className="ck" onClose={() => setOpen(false)} onClick={(e) => { if (e.target === box.current) setOpen(false); }} aria-label="Search the site">
      <div className="ckin">
        <div className="ckq">
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" /><path d="m20 20-4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
          <input ref={input} value={q} onChange={(e) => { setQ(e.target.value); setSel(0); }} onKeyDown={onKeys} placeholder="Search clubs, cities and pages" aria-label="Search" role="combobox" aria-expanded="true" aria-controls="ck-list" aria-activedescendant={items[sel] ? `ck-${sel}` : undefined} />
          <kbd>Esc</kbd>
        </div>
        <ul id="ck-list" role="listbox" className="cklist">
          {items.map((it, i) => (
            <li key={it.href} id={`ck-${i}`} role="option" aria-selected={i === sel} onMouseEnter={() => setSel(i)} onClick={() => go(it.href)}>
              {it.club ? (
                it.club.crest
                  // eslint-disable-next-line @next/next/no-img-element
                  ? <img src={it.club.crest} alt="" width={28} height={28} className="crest" />
                  : <span className="ckb" style={{ borderColor: it.club.color }}>{it.club.short}</span>
              ) : <span className="ckb page">→</span>}
              <span><b>{it.name}</b><small>{it.hint}</small></span>
            </li>
          ))}
          {items.length === 0 && <li className="ckempty">Nothing matches “{q}”.</li>}
        </ul>
        <p className="ckfoot"><span><kbd>↑</kbd><kbd>↓</kbd> to move</span><span><kbd>Enter</kbd> to open</span></p>
      </div>
    </dialog>
  );
}
