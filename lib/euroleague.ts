// Pulls clubs, rosters and results from EuroLeague's public data API into our database.
// It runs on the server when an admin presses "Sync" (this session could not reach the API,
// so the parsing below is deliberately forgiving and every step reports what it found).
import { CLUBS } from "./clubs";
import { q, tx } from "./db";

const BASE = process.env.EUROLEAGUE_API || "https://api-live.euroleague.net";

export function defaultSeason(now = new Date()) {
  const y = now.getUTCFullYear();
  return `E${now.getUTCMonth() >= 7 ? y : y - 1}`;
}

/* eslint-disable @typescript-eslint/no-explicit-any */
async function get(path: string): Promise<any> {
  const res = await fetch(BASE + path, { headers: { accept: "application/json" }, cache: "no-store" });
  if (!res.ok) throw new Error(`${path} answered ${res.status}`);
  return res.json();
}
const list = (x: any): any[] => (Array.isArray(x) ? x : Array.isArray(x?.data) ? x.data : Array.isArray(x?.items) ? x.items : []);
const str = (...v: any[]) => String(v.find((x) => typeof x === "string" && x.trim()) ?? "").trim();

function niceName(raw: string) {
  const s = raw.includes(",") ? raw.split(",").map((p) => p.trim()).reverse().join(" ") : raw;
  return s.toLowerCase().replace(/(^|[\s'-])(\p{L})/gu, (_, a, b) => a + b.toUpperCase());
}

const KEEP: Record<string, string> = { ldlc: "LDLC", sap: "SAP", and: "and", of: "of", de: "de", del: "del" };
const title = (s: string) => s && s === s.toUpperCase()
  ? s.toLowerCase().replace(/(^|[\s'-])(\p{L})/gu, (_, a, b) => a + b.toUpperCase()).replace(/\b\p{L}+\b/gu, (w) => KEEP[w.toLowerCase()] ?? w).replace(/^\p{Ll}/u, (c) => c.toUpperCase())
  : s;

function catalogFor(code: string, name: string) {
  const n = name.toLowerCase();
  return CLUBS.find((c) => c.elCode === code) ?? CLUBS.find((c) => c.aliases.some((a) => n.includes(a)));
}

export type SyncReport = { clubs: number; players: number; results: number; problems: string[] };

export async function syncEuroLeague(season = defaultSeason(), parts = { clubs: true, rosters: true, results: true }): Promise<SyncReport> {
  const rep: SyncReport = { clubs: 0, players: 0, results: 0, problems: [] };
  const comp = `/v2/competitions/E/seasons/${season}`;
  let codes: string[] = [];

  if (parts.clubs || parts.rosters) {
    try {
      const clubs = list(await get(`${comp}/clubs`));
      if (!clubs.length) rep.problems.push("The clubs list came back empty. Check the season code.");
      for (const c of clubs) {
        const code = str(c.code, c.clubCode);
        const name = str(c.name, c.clubName, c.alias);
        if (!code || !name) continue;
        codes.push(code);
        if (!parts.clubs) continue;
        const cat = catalogFor(code, name);
        await q(
          `insert into clubs (code, name, city, country, arena, crest_url, catalog_slug, season, synced_at)
           values ($1,$2,$3,$4,$5,$6,$7,$8, now())
           on conflict (code) do update set name=excluded.name, city=excluded.city, country=excluded.country,
             arena=excluded.arena, crest_url=excluded.crest_url, catalog_slug=excluded.catalog_slug, season=excluded.season, synced_at=now()`,
          [code, name, title(str(c.city)), str(c.country?.name, c.countryName, c.country), str(c.venue?.name, c.venueName, c.arena),
           str(c.images?.crest, c.crest, c.logo, c.images?.logo), cat?.slug ?? null, season],
        );
        rep.clubs++;
      }
      if (parts.clubs && codes.length) await q("delete from clubs where season <> '' and season <> $1 and logo_file_id is null", [season]);
    } catch (e) {
      rep.problems.push(`Clubs: ${(e as Error).message}`);
    }
  }

  if (parts.rosters) {
    if (!codes.length) codes = (await q<{ code: string }>("select code from clubs")).map((r) => r.code);
    for (const code of codes) {
      try {
        const people = list(await get(`${comp}/clubs/${code}/people`));
        const players = people.filter((p) => {
          const t = str(p.type, p.typeName).toLowerCase();
          return (t === "j" || t.includes("player")) && p.active !== false;
        });
        await tx(async (run) => {
          await run("delete from players where club_code = $1", [code]);
          for (const p of players) {
            const person = p.person ?? p;
            const h = person.height ? `${person.height} cm` : "";
            await run(
              "insert into players (club_code, season, name, number, position, nationality, height, image_url) values ($1,$2,$3,$4,$5,$6,$7,$8)",
              [code, season, niceName(str(person.name, p.name)), str(String(p.dorsal ?? p.number ?? "")), str(p.positionName, p.position),
               str(person.country?.name, person.nationality?.name, person.countryName), h, str(p.images?.headshot, person.images?.headshot, p.images?.action)],
            );
          }
        });
        rep.players += players.length;
      } catch (e) {
        rep.problems.push(`Roster ${code}: ${(e as Error).message}`);
      }
    }
  }

  if (parts.results) {
    try {
      const games = list(await get(`${comp}/games`));
      for (const g of games) {
        const home = g.local ?? g.home, away = g.road ?? g.away;
        const date = str(g.date, g.utcDate, g.startDate).slice(0, 10);
        if (!home || !away || !/^\d{4}-\d{2}-\d{2}$/.test(date)) continue;
        const played = g.played === true || g.status === "result";
        const tip = str(g.utcDate) || null;
        const venue = str(g.venue?.name);
        const round = g.round != null ? `Round ${g.round}` : str(g.roundName);
        const phase = str(g.phaseType?.code, g.phaseType?.name, g.phase).toLowerCase();
        const stage = phase.includes("final four") || phase === "ff" ? "finalfour" : phase.includes("play-in") || phase === "pi" ? "playin" : phase.includes("playoff") || phase === "po" ? "playoffs" : "regular";
        await q(
          `insert into results (ext_id, played_on, round, stage, home_name, away_name, home_code, away_code, home_score, away_score, tip_at, venue)
           values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
           on conflict (ext_id) do update set played_on=excluded.played_on, round=excluded.round, stage=excluded.stage,
             home_name=excluded.home_name, away_name=excluded.away_name, home_score=excluded.home_score, away_score=excluded.away_score,
             tip_at=excluded.tip_at, venue=excluded.venue`,
          [`${season}-${str(String(g.gameCode ?? g.code ?? g.id ?? "")) || `${date}-${str(home.club?.code, home.code)}-${str(away.club?.code, away.code)}`}`, date, round, stage,
           str(home.club?.name, home.name), str(away.club?.name, away.name), str(home.club?.code, home.code) || null, str(away.club?.code, away.code) || null,
           played ? Number(home.score) : null, played ? Number(away.score) : null, tip, title(venue)],
        );
        rep.results++;
      }
      await q(`update clubs c set arena = v.venue from (
          select distinct on (home_code) home_code, venue from results where venue <> '' and home_code is not null
          group by home_code, venue order by home_code, count(*) desc) v
        where c.code = v.home_code and c.arena = ''`);
    } catch (e) {
      rep.problems.push(`Results: ${(e as Error).message}`);
    }
  }

  if (parts.results) {
    try { await syncStandings(season); } catch (e) { rep.problems.push(`Standings: ${(e as Error).message}`); }
  }

  await q("insert into settings (key, value) values ('last_sync', $1) on conflict (key) do update set value = excluded.value",
    [JSON.stringify({ at: new Date().toISOString(), season, ...rep })]);
  return rep;
}

// The official EuroLeague table (their tie-break rules, points and last-5 form), saved as
// it stands after the latest round that has games played. Runs with every sync and again
// whenever a live game ends.
export type OfficialRow = { position: number; code: string; name: string; played: number; won: number; lost: number; pf: number; pa: number; form: string[] };
export async function syncStandings(season = defaultSeason()) {
  const r = (await q<{ n: number | null }>(`select max(substring(round from '\\d+')::int) as n from results
    where stage = 'regular' and home_score is not null and ext_id like $1`, [`${season}-%`]))[0]?.n;
  if (!r) return 0;
  const data = await get(`/v3/competitions/E/seasons/${season}/rounds/${r}/basicstandings`);
  const teams: OfficialRow[] = list(data?.teams ?? data).map((t: any) => ({
    position: Number(t.position), code: str(t.club?.code), name: str(t.club?.name),
    played: Number(t.gamesPlayed) || 0, won: Number(t.gamesWon) || 0, lost: Number(t.gamesLost) || 0,
    pf: Number(t.pointsFor) || 0, pa: Number(t.pointsAgainst) || 0,
    form: Array.isArray(t.last5Form) ? t.last5Form.map(String) : [],
  })).filter((t: OfficialRow) => t.code && t.position).sort((a: OfficialRow, b: OfficialRow) => a.position - b.position);
  if (!teams.length) throw new Error(`no official table for round ${r}`);
  await q("insert into settings (key, value) values ('standings', $1) on conflict (key) do update set value = excluded.value",
    [JSON.stringify({ season, round: r, at: new Date().toISOString(), teams })]);
  return teams.length;
}

// Keeps the site filled without anyone pressing "Sync": the first page view after the data
// is older than AUTO_MINUTES starts a sync in the background (one at a time per server).
const AUTO_MINUTES = 20;
let running: Promise<unknown> | null = null;
let checkedAt = 0;
export function autoSync() {
  if (running || Date.now() - checkedAt < 60_000) return;
  checkedAt = Date.now();
  running = (async () => {
    const row = (await q<{ value: string }>("select value from settings where key = 'last_sync'"))[0];
    const at = row ? Date.parse(JSON.parse(row.value).at) : 0;
    if (Date.now() - at < AUTO_MINUTES * 60_000) return;
    await syncEuroLeague();
  })().catch((e) => console.error("auto sync failed:", e)).finally(() => { running = null; });
}
