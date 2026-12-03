// Sample data so the site works before a real feed is connected.
// Every page that shows it says so. Scores here are made up.
import { CLUBS } from "../clubs";
import type { Game, StandingRow } from "../types";

function rng(seed: number) {
  let s = seed % 2147483647 || 1;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

const TIPS: [number, number][] = [[18, 45], [19, 0], [19, 30], [19, 45], [20, 0], [20, 15]]; // UTC

export function sampleGames(date: string, now = new Date()): Game[] {
  const [y, m, d] = date.split("-").map(Number);
  const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  if (dow < 2 || dow > 5) return []; // EuroLeague rounds run Tuesday to Friday
  const r = rng(y * 10000 + m * 100 + d);
  const pool = [...CLUBS].sort(() => r() - 0.5).slice(0, dow === 2 || dow === 5 ? 8 : 6);
  const games: Game[] = [];
  for (let i = 0; i < pool.length; i += 2) {
    const [h, mm] = TIPS[Math.floor(r() * TIPS.length)];
    const start = new Date(Date.UTC(y, m - 1, d, h, mm));
    const mins = (now.getTime() - start.getTime()) / 60000;
    const status = mins < 0 ? "scheduled" : mins < 110 ? "live" : "final";
    const played = status === "final" ? 4 : status === "live" ? Math.min(4, Math.max(1, Math.ceil(mins / 27))) : 0;
    const qs = () => Array.from({ length: played }, () => 14 + Math.floor(r() * 14));
    const hq = qs(), aq = qs();
    const sum = (a: number[]) => a.reduce((x, v) => x + v, 0);
    games.push({
      id: `sample-${date}-${i}`,
      start: start.toISOString(),
      status,
      clock: status === "live" ? `Q${played} ${String(Math.floor(r() * 10)).padStart(1, "0")}:${String(Math.floor(r() * 60)).padStart(2, "0")}` : undefined,
      round: "Regular season",
      home: { name: pool[i].name, clubSlug: pool[i].slug, score: played ? sum(hq) : null, quarters: hq },
      away: { name: pool[i + 1].name, clubSlug: pool[i + 1].slug, score: played ? sum(aq) : null, quarters: aq },
    });
  }
  return games.sort((a, b) => a.start.localeCompare(b.start));
}

export function sampleStandings(): StandingRow[] {
  const r = rng(2026);
  return CLUBS.map((c) => {
    const played = 14;
    const won = Math.floor(r() * 12) + 2;
    const pf = 1100 + Math.floor(r() * 140);
    return { rank: 0, name: c.name, clubSlug: c.slug, played, won, lost: played - won, pointsFor: pf, pointsAgainst: pf - (won - 7) * 9 - Math.floor(r() * 20) };
  })
    .sort((a, b) => b.won - a.won || b.pointsFor - b.pointsAgainst - (a.pointsFor - a.pointsAgainst))
    .map((row, i) => ({ ...row, rank: i + 1 }));
}
