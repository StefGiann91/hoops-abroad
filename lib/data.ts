import { apiGames, apiStandings } from "./providers/apisports";
import { sampleGames, sampleStandings } from "./providers/sample";
import type { Feed, Game, StandingRow } from "./types";

const useApi = () => process.env.DATA_PROVIDER === "apisports" && !!process.env.APISPORTS_KEY;

export async function getGames(date: string): Promise<Feed<Game[]>> {
  const updated = new Date().toISOString();
  if (useApi()) {
    try {
      return { data: await apiGames(date), source: "apisports", updated };
    } catch (e) {
      return { data: [], source: "apisports", updated, error: (e as Error).message };
    }
  }
  return { data: sampleGames(date), source: "sample", updated };
}

export async function getStandings(): Promise<Feed<StandingRow[]>> {
  const updated = new Date().toISOString();
  if (useApi()) {
    try {
      return { data: await apiStandings(), source: "apisports", updated };
    } catch (e) {
      return { data: [], source: "apisports", updated, error: (e as Error).message };
    }
  }
  return { data: sampleStandings(), source: "sample", updated };
}

export function isDate(s: string | null | undefined): s is string {
  return !!s && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));
}
