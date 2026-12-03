// API-Basketball (api-sports.io). Docs: https://api-sports.io/documentation/basketball/v1
// Needs APISPORTS_KEY. Responses are cached on our server so visitors never spend the quota directly.
import { matchClub } from "../clubs";
import type { Game, GameStatus, StandingRow } from "../types";

const BASE = "https://v1.basketball.api-sports.io";

export function currentSeason(now = new Date()) {
  const y = now.getUTCFullYear();
  return now.getUTCMonth() >= 7 ? `${y}-${y + 1}` : `${y - 1}-${y}`;
}

async function call<T>(path: string, revalidate: number): Promise<T> {
  const key = process.env.APISPORTS_KEY;
  if (!key) throw new Error("APISPORTS_KEY is not set");
  const res = await fetch(`${BASE}${path}`, { headers: { "x-apisports-key": key }, next: { revalidate } });
  if (!res.ok) throw new Error(`API-Basketball answered ${res.status}`);
  const body = await res.json();
  const errs = body?.errors;
  if (errs && (Array.isArray(errs) ? errs.length : Object.keys(errs).length)) throw new Error(`API-Basketball: ${JSON.stringify(errs)}`);
  return body.response as T;
}

const LIVE = new Set(["Q1", "Q2", "Q3", "Q4", "OT", "BT", "HT"]);
const FINAL = new Set(["FT", "AOT"]);
function status(short: string): GameStatus {
  if (LIVE.has(short)) return "live";
  if (FINAL.has(short)) return "final";
  if (["POST", "CANC", "SUSP", "AWD", "ABD"].includes(short)) return "postponed";
  return "scheduled";
}

type ApiScore = { total: number | null; quarter_1: number | null; quarter_2: number | null; quarter_3: number | null; quarter_4: number | null; over_time: number | null };
type ApiGame = {
  id: number; date: string; week?: string | null;
  status: { short: string; timer?: string | null };
  teams: { home: { name: string; logo?: string }; away: { name: string; logo?: string } };
  scores: { home: ApiScore; away: ApiScore };
};

function quarters(s: ApiScore) {
  return [s.quarter_1, s.quarter_2, s.quarter_3, s.quarter_4, s.over_time].filter((v): v is number => typeof v === "number");
}

export async function apiGames(date: string): Promise<Game[]> {
  const league = process.env.APISPORTS_LEAGUE || "120";
  const season = process.env.APISPORTS_SEASON || currentSeason();
  const rows = await call<ApiGame[]>(`/games?league=${league}&season=${season}&date=${date}&timezone=UTC`, 30);
  return rows.map((g) => {
    const st = status(g.status.short);
    const side = (t: { name: string; logo?: string }, s: ApiScore) => ({
      name: t.name, clubSlug: matchClub(t.name)?.slug, logo: t.logo, score: s.total, quarters: quarters(s),
    });
    return {
      id: String(g.id), start: g.date, status: st,
      clock: st === "live" ? (g.status.short === "HT" ? "Half" : `${g.status.short}${g.status.timer ? " " + g.status.timer : ""}`) : undefined,
      round: g.week ?? undefined,
      home: side(g.teams.home, g.scores.home), away: side(g.teams.away, g.scores.away),
    };
  }).sort((a, b) => a.start.localeCompare(b.start));
}

type ApiStanding = {
  position: number; team: { name: string; logo?: string };
  games: { played: number; win: { total: number }; lose: { total: number } };
  points: { for: number; against: number };
};

export async function apiStandings(): Promise<StandingRow[]> {
  const league = process.env.APISPORTS_LEAGUE || "120";
  const season = process.env.APISPORTS_SEASON || currentSeason();
  const groups = await call<ApiStanding[][]>(`/standings?league=${league}&season=${season}`, 900);
  const rows = groups[0] ?? [];
  return rows.map((r) => ({
    rank: r.position, name: r.team.name, clubSlug: matchClub(r.team.name)?.slug, logo: r.team.logo,
    played: r.games.played, won: r.games.win.total, lost: r.games.lose.total, pointsFor: r.points.for, pointsAgainst: r.points.against,
  }));
}
