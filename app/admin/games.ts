import type { GameOption } from "./Forms";
import { allClubs, crestFor, gamesByIds, reportableGames, type Result } from "@/lib/league";

// The choices for the "Which game?" menu in the post editor, newest first,
// each with a ready-made headline (winner first) for the title box.
export async function gameOptions(alsoId?: number | null): Promise<GameOption[]> {
  const [clubs, recent] = await Promise.all([allClubs(), reportableGames(80)]);
  const games: Result[] = [...recent];
  if (alsoId && !games.some((g) => g.id === alsoId)) games.push(...Object.values(await gamesByIds([alsoId])));
  return games.map((g) => {
    const home = crestFor(clubs, g.home_code, g.home_name)?.name ?? g.home_name, away = crestFor(clubs, g.away_code, g.away_name)?.name ?? g.away_name;
    const fin = g.home_score != null && g.away_score != null;
    const [y, m, d] = g.played_on.split("-").map(Number);
    const day = new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
    const title = !fin ? `${home} vs ${away}` : g.home_score! >= g.away_score! ? `${home} ${g.home_score}, ${away} ${g.away_score}` : `${away} ${g.away_score}, ${home} ${g.home_score}`;
    return { id: g.id, round: g.round, title, label: `${day} · ${g.round} · ${fin ? `${home} ${g.home_score}–${g.away_score} ${away}` : `${home} vs ${away} (not played yet)`}` };
  });
}
