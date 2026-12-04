import Link from "next/link";
import type { ClubView, Result } from "@/lib/league";
import { crestFor } from "@/lib/league";
import Crest from "./Crest";
import LocalTime from "./LocalTime";
import { GameCard, LiveLabel, LiveScore } from "./LiveParts";

function day(d: string) {
  const [y, m, dd] = d.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, dd)).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" });
}

// Score cards. Finished games show the score and who won; upcoming games show the
// tip-off in the visitor's time zone and the arena; games on right now show a LIVE
// badge with the score, quarter and clock, updated every 30 seconds.
export default function Results({ results, clubs, compact = false, reports = {} }: { results: Result[]; clubs: ClubView[]; compact?: boolean; reports?: Record<number, string> }) {
  if (!results.length) return <p className="muted">No games here yet.</p>;
  return (
    <div className={compact ? "results compact" : "results"}>
      {results.map((r) => {
        const fin = r.home_score != null && r.away_score != null;
        const sides = [
          { n: r.home_name, c: r.home_code, s: r.home_score, home: true },
          { n: r.away_name, c: r.away_code, s: r.away_score, home: false },
        ];
        const lead = fin ? Math.sign(r.home_score! - r.away_score!) : 0;
        return (
          <GameCard id={r.id} className={`card game${fin ? "" : " soon"}`} key={r.id}>
            <div className="gmeta">
              {fin ? <span>Final</span> : <LiveLabel id={r.id}><span>Upcoming</span></LiveLabel>}
              {fin || !r.tip_at ? <span>{day(r.played_on)}</span> : <span className="when"><LocalTime iso={r.tip_at} /></span>}
              {!compact && <span>{r.round}</span>}
            </div>
            {sides.map((s) => {
              const club = crestFor(clubs, s.c, s.n);
              const won = fin && ((s.home && lead > 0) || (!s.home && lead < 0));
              return (
                <div className={`gteam${fin && !won ? " lost" : ""}${won ? " won" : ""}`} key={String(s.home)} data-code={s.c ?? undefined}>
                  <Crest src={club?.crest} club={club?.catalog} name={s.n} size={28} />
                  {club ? <Link href={`/clubs/${club.key}`}>{club.name}</Link> : <span>{s.n}</span>}
                  {fin ? <b>{s.s}</b> : <LiveScore id={r.id} side={s.home ? "home" : "away"}><b /></LiveScore>}
                </div>
              );
            })}
            {!fin && r.venue && !compact && <p className="venue">{r.venue}</p>}
            {reports[r.id] && <Link className="rlink" href={`/blog/${reports[r.id]}`}>Read the game report →</Link>}
          </GameCard>
        );
      })}
    </div>
  );
}
