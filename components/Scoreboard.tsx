"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { clubBySlug } from "@/lib/clubs";
import type { Feed, Game } from "@/lib/types";
import Crest from "./Crest";

function localToday() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function shift(date: string, days: number) {
  const [y, m, d] = date.split("-").map(Number);
  const t = new Date(Date.UTC(y, m - 1, d + days));
  return t.toISOString().slice(0, 10);
}
function label(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" });
}

export default function Scoreboard({ initialDate, initialFeed, compact = false }: { initialDate: string; initialFeed: Feed<Game[]>; compact?: boolean }) {
  const [date, setDate] = useState(initialDate);
  const [feed, setFeed] = useState(initialFeed);
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState<string | null>(null);

  const load = useCallback(async (d: string, quiet = false) => {
    if (!quiet) setLoading(true);
    try {
      const res = await fetch(`/api/games?date=${d}`, { cache: "no-store" });
      if (res.ok) setFeed(await res.json());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setMounted(true);
    const t = localToday();
    if (!compact && window.location.hash.slice(1).match(/^\d{4}-\d{2}-\d{2}$/)) {
      const h = window.location.hash.slice(1);
      setDate(h); load(h);
    } else if (t !== initialDate) {
      setDate(t); load(t);
    }
  }, [compact, initialDate, load]);

  const anyLive = feed.data.some((g) => g.status === "live");
  const isToday = mounted && date === localToday();
  useEffect(() => {
    if (!anyLive && !isToday) return;
    const id = setInterval(() => load(date, true), anyLive ? 30000 : 120000);
    return () => clearInterval(id);
  }, [anyLive, isToday, date, load]);

  const go = (d: string) => {
    setDate(d); setOpen(null); load(d);
    if (!compact) history.replaceState(null, "", `#${d}`);
  };

  const time = (iso: string) => mounted ? new Date(iso).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZoneName: "short" }) : "";
  const games = compact ? feed.data.slice(0, 4) : feed.data;

  return (
    <div className="board">
      {!compact && (
        <div className="datebar">
          <button className="chip" type="button" onClick={() => go(shift(date, -1))} aria-label="Previous day">←</button>
          <div className="dlabel"><b>{label(date)}</b>{isToday && <span className="today">Today</span>}</div>
          <button className="chip" type="button" onClick={() => go(shift(date, 1))} aria-label="Next day">→</button>
          <label className="skip" htmlFor="pick">Pick a date</label>
          <input id="pick" type="date" value={date} onChange={(e) => e.target.value && go(e.target.value)} />
          {mounted && !isToday && <button className="chip" type="button" onClick={() => go(localToday())}>Today</button>}
        </div>
      )}
      {feed.source === "sample" && <p className="sample">Sample scores: these are made up so you can see how the page works. Real scores appear once a data feed is connected.</p>}
      {feed.error && <p className="sample">Scores are unavailable right now. {feed.error}</p>}
      <div className={`games${loading ? " dim" : ""}`} aria-live="polite">
        {games.length === 0 && !feed.error && (
          <p className="empty">No EuroLeague games {compact ? "today" : "on this day"}. Rounds are usually played Tuesday to Friday.</p>
        )}
        {games.map((g) => {
          const live = g.status === "live", fin = g.status === "final";
          const lead = g.home.score != null && g.away.score != null ? Math.sign(g.home.score - g.away.score) : 0;
          return (
            <article key={g.id} className={`game ${g.status}`}>
              <div className="gstat">
                {live ? <span className="livetag">Live · {g.clock}</span> : fin ? <span>Final</span> : g.status === "postponed" ? <span>Postponed</span> : <span>{time(g.start)}</span>}
                {!compact && (fin || live) && g.home.quarters.length > 0 && (
                  <button type="button" className="qbtn" aria-expanded={open === g.id} onClick={() => setOpen(open === g.id ? null : g.id)}>Quarters</button>
                )}
              </div>
              {[g.away, g.home].map((s, i) => {
                const club = s.clubSlug ? clubBySlug(s.clubSlug) : undefined;
                const winning = (i === 1 && lead > 0) || (i === 0 && lead < 0);
                return (
                  <div key={i} className={`team${winning && fin ? " won" : ""}`}>
                    <Crest club={club} name={s.name} logo={s.logo} size={28} />
                    {club ? <Link href={`/clubs/${club.slug}`}>{s.name}</Link> : <span>{s.name}</span>}
                    <small>{i === 1 ? "Home" : ""}</small>
                    <b className="pts">{s.score ?? ""}</b>
                  </div>
                );
              })}
              {open === g.id && (
                <div className="scroll"><table className="qt"><thead><tr><th>Team</th>{g.home.quarters.map((_, i) => <th key={i}>{i < 4 ? `Q${i + 1}` : "OT"}</th>)}<th>Total</th></tr></thead>
                  <tbody>{[g.away, g.home].map((s, i) => <tr key={i}><td>{s.name}</td>{s.quarters.map((q, j) => <td key={j}>{q}</td>)}<td><b>{s.score}</b></td></tr>)}</tbody></table></div>
              )}
            </article>
          );
        })}
      </div>
      {mounted && <p className="note">{anyLive ? "Live games refresh every 30 seconds." : ""} Times shown in your time zone. Updated {new Date(feed.updated).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}.</p>}
    </div>
  );
}
