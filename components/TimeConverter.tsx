"use client";
import { useEffect, useState } from "react";

const ZONES = [
  ["America/New_York", "Eastern (New York)"],
  ["America/Chicago", "Central (Chicago)"],
  ["America/Denver", "Mountain (Denver)"],
  ["America/Phoenix", "Arizona (Phoenix)"],
  ["America/Los_Angeles", "Pacific (Los Angeles)"],
  ["America/Anchorage", "Alaska"],
  ["Pacific/Honolulu", "Hawaii"],
] as const;

const TIPS = [
  { c: "Madrid / Barcelona / Valencia", z: "Europe/Madrid", h: 20, m: 45 },
  { c: "Belgrade", z: "Europe/Belgrade", h: 20, m: 30 },
  { c: "Athens / Piraeus", z: "Europe/Athens", h: 21, m: 15 },
  { c: "Istanbul", z: "Europe/Istanbul", h: 20, m: 45 },
  { c: "Kaunas", z: "Europe/Vilnius", h: 20, m: 0 },
  { c: "Tel Aviv", z: "Asia/Jerusalem", h: 20, m: 30 },
];

function offset(z: string, ms: number) {
  const p: Record<string, string> = {};
  for (const x of new Intl.DateTimeFormat("en-US", { timeZone: z, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" }).formatToParts(new Date(ms))) p[x.type] = x.value;
  return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute, +p.second) - ms;
}
function instant(z: string, h: number, m: number) {
  const n = new Date();
  const wall = Date.UTC(n.getFullYear(), n.getMonth(), n.getDate(), h, m);
  return wall - offset(z, wall - offset(z, wall));
}

export default function TimeConverter() {
  const [tz, setTz] = useState<string>("America/New_York");
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try {
      const saved = localStorage.getItem("ha-tz");
      const guess = Intl.DateTimeFormat().resolvedOptions().timeZone;
      const pick = [saved, guess].find((v) => v && ZONES.some(([z]) => z === v));
      if (pick) setTz(pick);
    } catch {}
    setReady(true);
  }, []);
  return (
    <div className="clock">
      <h3>When games tip off for you</h3>
      <p className="note">EuroLeague games are played in the European evening. Pick your time zone to see typical tip-off times today.</p>
      <label htmlFor="tz">Your time zone</label>
      <select id="tz" value={tz} onChange={(e) => { setTz(e.target.value); try { localStorage.setItem("ha-tz", e.target.value); } catch {} }}>
        {ZONES.map(([z, l]) => <option key={z} value={z}>{l}</option>)}
      </select>
      <ul className="times">
        {TIPS.map((t) => (
          <li key={t.c}>
            <span className="c">{t.c}<small>{t.h}:{String(t.m).padStart(2, "0")} local</small></span>
            <span className="t">{ready ? new Intl.DateTimeFormat("en-US", { timeZone: tz, hour: "numeric", minute: "2-digit" }).format(instant(t.z, t.h, t.m)) : "…"}</span>
          </li>
        ))}
      </ul>
      <p className="note">Typical local tip-off times; check each game on the scores page for the exact time.</p>
    </div>
  );
}
