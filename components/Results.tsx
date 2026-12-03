import Link from "next/link";
import type { ClubView, Result } from "@/lib/league";
import { crestFor } from "@/lib/league";
import Crest from "./Crest";

function day(d: string) {
  const [y, m, dd] = d.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, dd)).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" });
}

export default function Results({ results, clubs, showDate = true }: { results: Result[]; clubs: ClubView[]; showDate?: boolean }) {
  if (!results.length) return <p className="muted">No results yet.</p>;
  return (
    <div className="results">
      {results.map((r) => {
        const fin = r.home_score != null && r.away_score != null;
        const sides = [
          { n: r.home_name, c: r.home_code, s: r.home_score, home: true },
          { n: r.away_name, c: r.away_code, s: r.away_score, home: false },
        ];
        const lead = fin ? Math.sign(r.home_score! - r.away_score!) : 0;
        return (
          <article className="card game glow" key={r.id}>
            <div className="gmeta"><span>{fin ? "Final" : "Upcoming"}</span>{showDate && <span>{day(r.played_on)}</span>}<span>{r.round}</span></div>
            {sides.map((s) => {
              const club = crestFor(clubs, s.c, s.n);
              const won = fin && ((s.home && lead > 0) || (!s.home && lead < 0));
              return (
                <div className={`gteam${fin && !won ? " lost" : ""}${won ? " won" : ""}`} key={String(s.home)}>
                  <Crest src={club?.crest} club={club?.catalog} name={s.n} size={28} />
                  {club ? <Link href={`/clubs/${club.key}`}>{s.n}</Link> : <span>{s.n}</span>}
                  {s.home && <small>Home</small>}
                  <b>{s.s ?? ""}</b>
                </div>
              );
            })}
            {fin && <div className="margin" aria-hidden="true"><span style={{ ["--p" as string]: `${50 + Math.max(-45, Math.min(45, (r.home_score! - r.away_score!) * 2.2))}%` }} /></div>}
          </article>
        );
      })}
    </div>
  );
}
