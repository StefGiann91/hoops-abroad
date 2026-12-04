"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { TAGS, type Tag } from "@/lib/clubs";
import type { ClubView } from "@/lib/league";
import Crest from "./Crest";

export default function ClubBrowser({ clubs }: { clubs: ClubView[] }) {
  const [pick, setPick] = useState<Tag | "All">("All");
  const [q, setQ] = useState("");
  useEffect(() => {
    try { const p = localStorage.getItem("ha-tag"); if (p && (p === "All" || TAGS.includes(p as Tag))) setPick(p as Tag | "All"); } catch {}
  }, []);
  const choose = (t: Tag | "All") => { setPick(t); try { localStorage.setItem("ha-tag", t); } catch {} };
  const s = q.trim().toLowerCase();
  const list = clubs.filter((c) => (pick === "All" || c.catalog?.tags.includes(pick)) && (!s || `${c.name} ${c.city} ${c.country}`.toLowerCase().includes(s)));
  return (
    <>
      <div className="filters">
        <div className="chips" role="group" aria-label="Filter clubs">
          {(["All", ...TAGS] as const).map((t) => <button key={t} type="button" className="chip" aria-pressed={pick === t} onClick={() => choose(t)}>{t}</button>)}
        </div>
        <label className="sr" htmlFor="cq">Search clubs</label>
        <input id="cq" type="search" placeholder="Search club, city or country" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <p className="muted small">{list.length} {list.length === 1 ? "club" : "clubs"}</p>
      <div className="clubgrid">
        {list.map((c) => {
          const t = c.catalog?.titles.length ?? 0;
          const col = c.catalog ? (c.catalog.colors[0] === "#ffffff" ? c.catalog.colors[1] : c.catalog.colors[0]) : "#3d7bff";
          return (
            <Link key={c.key} href={`/clubs/${c.key}`} className="card clubcard glow" style={{ ["--club" as string]: col }} data-code={c.code ?? undefined}>
              <Crest src={c.crest} club={c.catalog} name={c.name} size={52} />
              <div>
                <h3>{c.name}</h3>
                <p className="muted small">{[c.city, c.country].filter(Boolean).join(", ")}</p>
                <p className="small">{t ? <><span className="accent">{t}×</span> EuroLeague champion</> : "Chasing a first EuroLeague title"}</p>
              </div>
            </Link>
          );
        })}
        {list.length === 0 && <p>No clubs match. <button type="button" className="chip" onClick={() => { setQ(""); choose("All"); }}>Show all</button></p>}
      </div>
    </>
  );
}
