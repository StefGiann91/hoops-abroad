// Read-side queries used by the public pages.
import { CLUBS, type Club } from "./clubs";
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
  const crest = row?.logo_file_id ? `/files/${row.logo_file_id}` : row?.crest_url || null;
  return {
    key: cat?.slug ?? row!.code.toLowerCase(),
    code: row?.code ?? cat?.elCode ?? null,
    name: row?.name || cat!.name,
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

export type Result = { id: number; played_on: string; round: string; stage: string; home_name: string; away_name: string; home_code: string | null; away_code: string | null; home_score: number | null; away_score: number | null };
const RES = "select id, to_char(played_on, 'YYYY-MM-DD') as played_on, round, stage, home_name, away_name, home_code, away_code, home_score, away_score from results";

export async function rounds(): Promise<{ round: string; first: string }[]> {
  if (!hasDb()) return [];
  try {
    return await q("select round, to_char(min(played_on), 'YYYY-MM-DD') as first from results group by round order by min(played_on) desc");
  } catch { return []; }
}

export async function resultsForRound(round: string): Promise<Result[]> {
  if (!hasDb()) return [];
  try { return await q<Result>(`${RES} where round = $1 order by played_on, id`, [round]); } catch { return []; }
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

export type Standing = { name: string; code: string | null; played: number; won: number; lost: number; pf: number; pa: number };
export async function standings(): Promise<Standing[]> {
  if (!hasDb()) return [];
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

export type Post = { id: number; slug: string; title: string; round: string; summary: string; body: string; published: boolean; published_at: string | null; created_at: string };
export async function publishedPosts(limit = 50): Promise<Post[]> {
  if (!hasDb()) return [];
  try { return await q<Post>("select * from posts where published order by coalesce(published_at, created_at) desc limit $1", [limit]); } catch { return []; }
}
export async function postBySlug(slug: string) {
  if (!hasDb()) return undefined;
  try { return await one<Post>("select * from posts where slug = $1 and published", [slug]); } catch { return undefined; }
}
export type FileRow = { id: number; name: string; mime: string; size: number };
export async function postFiles(postId: number): Promise<FileRow[]> {
  return q<FileRow>("select id, name, mime, size from files where post_id = $1 order by id", [postId]);
}

// Map a team name or code from results to a club page.
export function crestFor(clubs: ClubView[], code: string | null, name: string) {
  return clubs.find((c) => (code && c.code === code) || c.name === name);
}
