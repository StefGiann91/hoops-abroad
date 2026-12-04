// Read-side queries used by the public pages.
import { CLUBS, CRESTS, type Club } from "./clubs";
import { hasDb, one, q } from "./db";

export type ClubView = {
  key: string; // URL slug: catalog slug, or the feed code in lower case
  code: string | null;
  name: string;
  city: string;
  country: string;
  arena: string;
  crest: string | null; // URL to show as the logo, if we have one
  catalog?: Club;
  lat?: number;
  lon?: number;
};

type ClubRow = { code: string; name: string; city: string; country: string; arena: string; crest_url: string; logo_file_id: number | null; catalog_slug: string | null };

function view(row: ClubRow | undefined, cat: Club | undefined): ClubView {
  const code = row?.code ?? cat?.elCode ?? "";
  const crest = row?.logo_file_id ? `/files/${row.logo_file_id}` : row?.crest_url || CRESTS[code] || null;
  return {
    key: cat?.slug ?? row!.code.toLowerCase(),
    code: row?.code ?? cat?.elCode ?? null,
    name: cat?.name || row!.name, // our plain name; the feed's includes sponsors
    city: row?.city || cat?.city || "",
    country: row?.country || cat?.country || "",
    arena: row?.arena || "",
    crest,
    catalog: cat,
    lat: cat?.lat,
    lon: cat?.lon,
  };
}

async function clubRows(): Promise<ClubRow[]> {
  if (!hasDb()) return [];
  try { return await q<ClubRow>("select code, name, city, country, arena, crest_url, logo_file_id, catalog_slug from clubs order by name"); } catch { return []; }
}

// Clubs synced from the EuroLeague feed, joined with our own editorial data.
// Before the first sync, falls back to our catalog alone.
export async function allClubs(): Promise<ClubView[]> {
  const rows = await clubRows();
  if (!rows.length) return CLUBS.map((c) => view(undefined, c));
  return rows.map((r) => view(r, CLUBS.find((c) => c.slug === r.catalog_slug))).sort((a, b) => a.name.localeCompare(b.name));
}

export async function findClub(key: string): Promise<ClubView | undefined> {
  return (await allClubs()).find((c) => c.key === key) ?? (() => { const c = CLUBS.find((x) => x.slug === key); return c ? view(undefined, c) : undefined; })();
}

export type Player = { name: string; number: string; position: string; nationality: string; height: string; image_url: string };
export async function roster(code: string | null): Promise<Player[]> {
  if (!code || !hasDb()) return [];
  try {
    return await q<Player>("select name, number, position, nationality, height, image_url from players where club_code = $1 order by nullif(regexp_replace(number, '\\D', '', 'g'), '')::int nulls last, name", [code]);
  } catch { return []; }
}

export type Result = { id: number; played_on: string; round: string; stage: string; home_name: string; away_name: string; home_code: string | null; away_code: string | null; home_score: number | null; away_score: number | null; tip_at: string | null; venue: string };
const RES = `select id, to_char(played_on, 'YYYY-MM-DD') as played_on, round, stage, home_name, away_name, home_code, away_code, home_score, away_score,
  to_char(tip_at at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') as tip_at, venue from results`;

export type Round = { round: string; first: string; games: number; played: number };
// Rounds in calendar order, with how many of their games are finished.
export async function rounds(): Promise<Round[]> {
  if (!hasDb()) return [];
  try {
    return await q<Round>(`select round, to_char(min(played_on), 'YYYY-MM-DD') as first, count(*)::int as games, count(home_score)::int as played
      from results group by round order by min(played_on), round`);
  } catch { return []; }
}

// The round fans care about now: the first one that is not finished yet, or the last one.
export function currentRound(all: Round[]): Round | undefined {
  const live = all.find((r) => r.played < r.games);
  if (!live) return all[all.length - 1];
  // If nothing in it has been played and the previous round just ended, show the previous one first.
  const i = all.indexOf(live);
  return live.played === 0 && i > 0 ? all[i - 1] : live;
}

// Includes games on right now (tipped off, no final score yet), so they show as live.
export async function upcomingGames(limit = 8): Promise<Result[]> {
  if (!hasDb()) return [];
  try { return await q<Result>(`${RES} where home_score is null and coalesce(tip_at + interval '4 hours', played_on + interval '1 day') > now() order by coalesce(tip_at, played_on), id limit $1`, [limit]); } catch { return []; }
}

// For the "my team" panel: each club's last result and next game.
export type TeamGlance = { last: Result | null; next: Result | null };
export async function teamGlances(): Promise<Record<string, TeamGlance>> {
  if (!hasDb()) return {};
  try {
    const last = await q<Result & { code: string }>(`select distinct on (code) * from (
        select r.*, unnest(array[r.home_code, r.away_code]) as code from (${RES} where home_score is not null) r) x
      where code is not null order by code, played_on desc, id desc`);
    const next = await q<Result & { code: string }>(`select distinct on (code) * from (
        select r.*, unnest(array[r.home_code, r.away_code]) as code from (${RES} where home_score is null) r) x
      where code is not null and coalesce(tip_at::timestamptz + interval '4 hours', played_on::date + interval '1 day') > now() order by code, coalesce(tip_at::timestamptz, played_on::date), id`);
    const out: Record<string, TeamGlance> = {};
    for (const r of last) (out[r.code] ??= { last: null, next: null }).last = r;
    for (const r of next) (out[r.code] ??= { last: null, next: null }).next = r;
    return out;
  } catch (e) { console.error(e); return {}; }
}

export async function resultsForRound(round: string): Promise<Result[]> {
  if (!hasDb()) return [];
  try { return await q<Result>(`${RES} where round = $1 order by coalesce(tip_at, played_on), id`, [round]); } catch { return []; }
}

export async function latestResults(limit = 8): Promise<Result[]> {
  if (!hasDb()) return [];
  try { return await q<Result>(`${RES} where home_score is not null order by played_on desc, id desc limit $1`, [limit]); } catch { return []; }
}

export async function clubResults(code: string | null, name: string): Promise<Result[]> {
  if (!hasDb()) return [];
  try {
    return await q<Result>(`${RES} where (home_code = $1 or away_code = $1 or home_name = $2 or away_name = $2) order by played_on desc limit 12`, [code ?? "", name]);
  } catch { return []; }
}

export type Standing = { name: string; code: string | null; played: number; won: number; lost: number; pf: number; pa: number; form?: string[] };
// The official EuroLeague table when we have it; otherwise worked out from our results.
export async function standings(): Promise<Standing[]> {
  if (!hasDb()) return [];
  try {
    const row = (await q<{ value: string }>("select value from settings where key = 'standings'"))[0];
    const off = row ? (JSON.parse(row.value) as { teams?: Standing[] }) : null;
    if (off?.teams?.length) return off.teams.map(({ name, code, played, won, lost, pf, pa, form }) => ({ name, code, played, won, lost, pf, pa, form }));
  } catch (e) { console.error("official standings unreadable:", e); }
  try {
    const rows = await q<Result>(`${RES} where stage = 'regular' and home_score is not null and away_score is not null`);
    const t = new Map<string, Standing>();
    const add = (name: string, code: string | null, f: number, a: number) => {
      const k = code || name;
      const s = t.get(k) ?? { name, code, played: 0, won: 0, lost: 0, pf: 0, pa: 0 };
      s.played++; s.pf += f; s.pa += a; if (f > a) s.won++; else s.lost++;
      t.set(k, s);
    };
    for (const r of rows) { add(r.home_name, r.home_code, r.home_score!, r.away_score!); add(r.away_name, r.away_code, r.away_score!, r.home_score!); }
    return [...t.values()].sort((a, b) => b.won / b.played - a.won / a.played || b.pf - b.pa - (a.pf - a.pa));
  } catch { return []; }
}

// Blog posts. A "report" is a write-up of one game (linked to it); an "update" is a weekly round-up.
export type PostKind = "report" | "update";
export type Post = {
  id: number; slug: string; title: string; kind: PostKind; game_id: number | null; round: string; summary: string; body: string;
  published: boolean; published_at: string | null; created_at: string; author: string | null; cover: number | null;
};
const POST = `select p.id, p.slug, p.title, p.kind, p.game_id, p.round, p.summary, p.body, p.published, p.published_at, p.created_at,
  nullif(u.name, '') as author,
  (select f.id from files f where f.post_id = p.id and f.mime like 'image/%' order by f.id limit 1) as cover
  from posts p left join users u on u.id = p.author_id`;

export async function publishedPosts(limit = 50, kind?: PostKind): Promise<Post[]> {
  if (!hasDb()) return [];
  try {
    return await q<Post>(`${POST} where p.published and ($2::text is null or p.kind = $2) order by coalesce(p.published_at, p.created_at) desc, p.id desc limit $1`, [limit, kind ?? null]);
  } catch (e) { console.error(e); return []; }
}
export async function postBySlug(slug: string) {
  if (!hasDb()) return undefined;
  try { return await one<Post>(`${POST} where p.slug = $1 and p.published`, [slug]); } catch { return undefined; }
}

// The games a set of posts are about, by game id.
export async function gamesByIds(ids: (number | null)[]): Promise<Record<number, Result>> {
  const want = [...new Set(ids.filter((x): x is number => x != null))];
  if (!want.length || !hasDb()) return {};
  try { return Object.fromEntries((await q<Result>(`${RES} where id = any($1::int[])`, [want])).map((r) => [r.id, r])); } catch { return {}; }
}

// Published game reports, as game id -> post slug, for the "Read the report" link on score cards.
export async function reportLinks(): Promise<Record<number, string>> {
  if (!hasDb()) return {};
  try {
    const rows = await q<{ game_id: number; slug: string }>("select game_id, slug from posts where published and kind = 'report' and game_id is not null order by coalesce(published_at, created_at)");
    return Object.fromEntries(rows.map((r) => [r.game_id, r.slug]));
  } catch { return {}; }
}

// Games an admin can write a report about: finished ones and any that have tipped off, newest first.
export async function reportableGames(limit = 60): Promise<Result[]> {
  if (!hasDb()) return [];
  try { return await q<Result>(`${RES} where home_score is not null or tip_at < now() order by coalesce(tip_at, played_on) desc, id desc limit $1`, [limit]); } catch { return []; }
}

export const readingMinutes = (body: string) => Math.max(1, Math.round(body.trim().split(/\s+/).length / 220));

export type FileRow = { id: number; name: string; mime: string; size: number };

export async function postFiles(postId: number): Promise<FileRow[]> {
  return q<FileRow>("select id, name, mime, size from files where post_id = $1 order by id", [postId]);
}

// Map a team name or code from results to a club page.
export function crestFor(clubs: ClubView[], code: string | null, name: string) {
  return clubs.find((c) => (code && c.code === code) || c.name === name);
}
