"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { CLUBS, TAGS, type Tag } from "@/lib/clubs";
import Crest from "./Crest";

export default function ClubBrowser() {
  const [pick, setPick] = useState<Tag | "All">("All");
  const [q, setQ] = useState("");
  useEffect(() => {
    try { const p = localStorage.getItem("ha-tag"); if (p && (p === "All" || TAGS.includes(p as Tag))) setPick(p as Tag | "All"); } catch {}
  }, []);
  const choose = (t: Tag | "All") => { setPick(t); try { localStorage.setItem("ha-tag", t); } catch {} };
  const s = q.trim().toLowerCase();
  const list = CLUBS.filter((c) => (pick === "All" || c.tags.includes(pick)) && (!s || `${c.name} ${c.city} ${c.country}`.toLowerCase().includes(s)));
  return (
    <>
      <div className="filters">
        <div className="chips" role="group" aria-label="Filter by what you care about">
          {(["All", ...TAGS] as const).map((t) => <button key={t} type="button" className="chip" aria-pressed={pick === t} onClick={() => choose(t)}>{t}</button>)}
        </div>
        <label className="skip" htmlFor="cq">Search clubs</label>
        <input id="cq" className="search" type="search" placeholder="Search by club, city or country" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <p className="count">{list.length} {list.length === 1 ? "club" : "clubs"}</p>
      <div className="clubs">
        {list.map((c) => (
          <Link key={c.slug} href={`/clubs/${c.slug}`} className="club">
            <h3><Crest club={c} size={34} />{c.name}</h3>
            <div className="city">{c.city}, {c.country}{c.titles.length ? ` · ${c.titles.length} EuroLeague ${c.titles.length === 1 ? "title" : "titles"}` : ""}</div>
            <p>{c.blurb}</p>
            <div className="tags">{c.tags.map((t) => <span key={t}>{t}</span>)}</div>
          </Link>
        ))}
        {list.length === 0 && <p>No clubs match. <button type="button" className="chip" onClick={() => { setQ(""); choose("All"); }}>Show all clubs</button></p>}
      </div>
    </>
  );
}
