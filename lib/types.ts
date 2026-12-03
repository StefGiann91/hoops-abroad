export type GameStatus = "scheduled" | "live" | "final" | "postponed";

export type Side = {
  name: string;
  clubSlug?: string;
  logo?: string; // only when the data feed licenses one to us
  score: number | null;
  quarters: number[];
};

export type Game = {
  id: string;
  start: string; // ISO timestamp
  status: GameStatus;
  clock?: string; // e.g. "Q3 4:12" or "Half"
  round?: string;
  home: Side;
  away: Side;
};

export type StandingRow = {
  rank: number;
  name: string;
  clubSlug?: string;
  logo?: string;
  played: number;
  won: number;
  lost: number;
  pointsFor: number;
  pointsAgainst: number;
};

export type Feed<T> = {
  data: T;
  source: "sample" | "apisports";
  updated: string; // ISO timestamp
  error?: string;
};
