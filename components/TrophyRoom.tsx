"use client";
import Link from "next/link";
import { useState } from "react";
import { CHAMPIONS, CLUBS } from "@/lib/clubs";
import Crest from "./Crest";

const winners = CLUBS.filter((c) => c.titles.length).sort((a, b) => b.titles.length - a.titles.length || a.titles[0] - b.titles[0]);
const max = winners[0]?.titles.length ?? 1;

export default function TrophyRoom() {
  const [sel, setSel] = useState<string | null>(null);
  const club = sel ? CLUBS.find((c) => c.slug === sel) : undefined;
  return (
    <div className="trophy">
      <div>
        <h2 className="h2">The trophy cabinet</h2>
        <p className="lede">EuroLeague and European Cup titles for the clubs we cover, through 2025. Pick a club to light up its years.</p>
        <div className="bars">
          {winners.map((c) => (
            <button key={c.slug} type="button" className={`bar${sel === c.slug ? " on" : ""}`} aria-pressed={sel === c.slug} onClick={() => setSel(sel === c.slug ? null : c.slug)}>
              <Crest club={c} size={26} />
              <span className="bn">{c.name}</span>
              <span className="track"><span style={{ width: `${(c.titles.length / max) * 100}%`, background: c.colors[0] === "#ffffff" ? c.colors[1] : c.colors[0] }} /></span>
              <b>{c.titles.length}</b>
            </button>
          ))}
        </div>
        <p className="note">CSKA Moscow (eight titles) is not covered while Russian clubs are suspended from European competition.</p>
      </div>
      <div>
        <h3>{club ? `${club.name}: ${club.titles.join(", ")}` : "Every title, by year"}</h3>
        <div className="years">
          {Array.from({ length: 2029 - 1950 + 1 }, (_, i) => 1950 + i).map((y) => {
            if (y < 1958 || y > 2025) return <span key={y} className="y off" aria-hidden="true" />;
            const hit = club?.titles.includes(y);
            const any = CLUBS.some((c) => c.titles.includes(y));
            return <span key={y} className={hit ? "y hit" : any ? "y cov" : "y"} title={String(y)}>{y % 10 === 0 || hit ? y : ""}</span>;
          })}
        </div>
        <p className="note">Each row is a decade, starting with the 1950s. Filled squares are titles won by clubs we cover. {club && <Link href={`/clubs/${club.slug}`}>Read the {club.name} story →</Link>}</p>
        <h3 style={{ marginTop: 28 }}>Champions since 2000</h3>
        <ol className="champs">
          {[...CHAMPIONS].reverse().map((c) => {
            const k = CLUBS.find((x) => x.name === c.club);
            return <li key={c.year}><b>{c.year}</b><span>{k ? <Link href={`/clubs/${k.slug}`}>{c.club}</Link> : c.club}{c.note && <small>{c.note}</small>}</span></li>;
          })}
        </ol>
      </div>
    </div>
  );
}
