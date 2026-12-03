import Link from "next/link";
import type { ClubView, Result } from "@/lib/league";
import { crestFor } from "@/lib/league";

// A scrolling strip of the latest scores under the header, like a broadcast ticker.
// The list is drawn twice so the loop is seamless; hovering or focusing pauses it.
export default function Ticker({ results, clubs }: { results: Result[]; clubs: ClubView[] }) {
  const done = results.filter((r) => r.home_score != null && r.away_score != null);
  if (!done.length) return null;
  const short = (code: string | null, name: string) => crestFor(clubs, code, name)?.catalog?.short ?? (code || name.slice(0, 3)).toUpperCase();
  const item = (r: Result, k: string, hidden?: boolean) => {
    const hw = r.home_score! > r.away_score!;
    return (
      <Link key={k} href={`/scores?round=${encodeURIComponent(r.round)}`} className="tk" tabIndex={hidden ? -1 : undefined}>
        <span className={hw ? "w" : ""}>{short(r.home_code, r.home_name)} <b>{r.home_score}</b></span>
        <span className={!hw ? "w" : ""}>{short(r.away_code, r.away_name)} <b>{r.away_score}</b></span>
        <em>{r.round}</em>
      </Link>
    );
  };
  return (
    <div className="ticker" aria-label="Latest scores">
      <span className="tklabel"><span className="dot" />Final scores</span>
      <div className="tkview">
        <div className="tktrack" style={{ ["--n" as string]: done.length }}>
          {done.map((r) => item(r, `a${r.id}`))}
          <span aria-hidden="true" className="tkdup">{done.map((r) => item(r, `b${r.id}`, true))}</span>
        </div>
      </div>
    </div>
  );
}
