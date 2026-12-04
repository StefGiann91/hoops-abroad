// Live scores. While a game is on, we read EuroLeague's live game feed (the one their own
// site uses) at most every 20 seconds, and only for games that have tipped off and have no
// final score yet. When a game ends, its final score is saved straight away so the
// standings update without waiting for the next full sync.
import { hasDb, q } from "./db";
import { syncStandings } from "./euroleague";

const LIVE = process.env.EUROLEAGUE_LIVE || "https://live.euroleague.net";
const FRESH_MS = 20_000;
// A game is "in the window" from 10 minutes before tip-off until 4 hours after it.
const WINDOW = `tip_at between now() - interval '4 hours' and now() + interval '10 minutes'`;

export type LiveGame = {
  id: number;
  state: "pre" | "live" | "final";
  home: number | null;
  away: number | null;
  label: string; // "Q3 · 4:12", "Halftime", "Final", "Starting soon"
};
export type LiveReport = { games: LiveGame[]; next: string | null; at: string };

type Row = { id: number; ext_id: string; tip_at: string };

/* eslint-disable @typescript-eslint/no-explicit-any */
// Reads one game from the live feed. Returns null before tip-off (the feed is empty then).
async function header(season: string, code: string): Promise<any | null> {
  if (process.env.LIVE_FAKE) return fake(code);
  const res = await fetch(`${LIVE}/api/Header?gamecode=${code}&seasoncode=${season}`, { cache: "no-store", headers: { accept: "application/json" }, signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`live feed answered ${res.status}`);
  const text = (await res.text()).trim();
  return text ? JSON.parse(text) : null;
}

const num = (v: any) => { const n = Number(String(v ?? "").trim()); return Number.isFinite(n) ? n : null; };
const mins = (t: any) => { const [m, s] = String(t ?? "").split(":").map(Number); return Number.isFinite(m) ? m + (s || 0) / 60 : 0; };

export function readHeader(id: number, h: any, tipped: boolean): LiveGame {
  if (!h) return { id, state: "pre", home: null, away: null, label: tipped ? "Starting soon" : "" };
  const home = num(h.ScoreA), away = num(h.ScoreB);
  const played = mins(h.GameTime);
  const clock = String(h.RemainingPartialTime ?? "").trim();
  const ended = !h.Live && played >= 40 && clock.startsWith("00:00") && home != null && away != null && home !== away;
  if (ended) return { id, state: "final", home, away, label: "Final" };
  if (!h.Live && !played && !home && !away) return { id, state: "pre", home: null, away: null, label: "Starting soon" };
  return { id, state: "live", home: home ?? 0, away: away ?? 0, label: period(h.Quarter, played, clock) };
}

function period(quarter: any, played: number, clock: string) {
  let q = num(String(quarter ?? "").replace(/\D/g, ""));
  // The feed sometimes leaves Quarter blank: work it out from the minutes played.
  if (!q) q = played >= 40 ? 5 + Math.floor((played - 40) / 5) : Math.min(4, Math.floor(played / 10) + 1);
  const name = q <= 4 ? `Q${q}` : q === 5 ? "OT" : `${q - 4}OT`;
  const c = clock.replace(/^0(\d:)/, "$1");
  if (clock.startsWith("00:00")) return q === 2 ? "Halftime" : `End of ${name}`;
  return c ? `${name} · ${c}` : name;
}

// One shared read per 20 seconds, however many visitors ask.
let cache: { at: number; report: LiveReport } | null = null;
let pending: Promise<LiveReport> | null = null;

export async function liveReport(): Promise<LiveReport> {
  if (cache && Date.now() - cache.at < FRESH_MS) return cache.report;
  pending ??= build().then((r) => { cache = { at: Date.now(), report: r }; return r; }).finally(() => { pending = null; });
  return pending;
}

async function build(): Promise<LiveReport> {
  const at = new Date().toISOString();
  if (!hasDb()) return { games: [], next: null, at };
  const rows = await q<Row>(`select id, ext_id, to_char(tip_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') as tip_at
    from results where home_score is null and ${WINDOW} order by tip_at`);
  const games = await Promise.all(rows.map(async (r): Promise<LiveGame> => {
    const [season, code] = r.ext_id.split("-");
    const tipped = Date.parse(r.tip_at) <= Date.now();
    try {
      const g = readHeader(r.id, await header(season, code), tipped);
      if (g.state === "final") {
        const saved = await q("update results set home_score = $2, away_score = $3 where id = $1 and home_score is null returning id", [r.id, g.home, g.away]);
        if (saved.length) refreshTable(season);
      }
      return g;
    } catch (e) {
      console.error("live feed failed for", r.ext_id, e);
      return { id: r.id, state: tipped ? "live" : "pre", home: null, away: null, label: tipped ? "Live" : "" };
    }
  }));
  const next = (await q<{ t: string }>(`select to_char(min(tip_at) at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') as t
    from results where home_score is null and tip_at > now() + interval '10 minutes'`))[0]?.t ?? null;
  return { games, next, at };
}

// After a game ends, update the official table now and again in a few minutes,
// in case the league publishes its table a little after the final buzzer.
function refreshTable(season: string) {
  const run = () => syncStandings(season).catch((e) => console.error("standings refresh failed:", e));
  run();
  setTimeout(run, 5 * 60_000);
}

// For testing the badge without a real game on: LIVE_FAKE=1 makes every game in the
// window look like it is in the third quarter.
function fake(code: string) {
  const n = Number(code);
  return { Live: true, ScoreA: String(55 + (n % 9)), ScoreB: String(52 + (n % 7)), Quarter: "3", GameTime: "24:48", RemainingPartialTime: "05:12" };
}
