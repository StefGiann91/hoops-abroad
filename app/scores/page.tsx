import type { Metadata } from "next";
import Link from "next/link";
import Results from "@/components/Results";
import RoundSelect from "@/components/RoundSelect";
import { allClubs, currentRound, reportLinks, resultsForRound, rounds } from "@/lib/league";

export const metadata: Metadata = { title: "Scores", description: "EuroLeague scores and schedule, round by round, with tip-off times in your time zone." };
export const dynamic = "force-dynamic";

export default async function Scores({ searchParams }: { searchParams: Promise<{ round?: string }> }) {
  const all = await rounds();
  const want = (await searchParams).round;
  const round = all.find((r) => r.round === want) ?? currentRound(all);
  const i = round ? all.indexOf(round) : -1;
  const prev = i > 0 ? all[i - 1] : undefined, next = i >= 0 && i < all.length - 1 ? all[i + 1] : undefined;
  const [clubs, results, reports] = await Promise.all([allClubs(), round ? resultsForRound(round.round) : Promise.resolve([]), reportLinks()]);
  const label = (r: (typeof all)[number]) => `${r.round}${r.played === r.games ? "" : r.played ? " · in progress" : " · upcoming"}`;
  return (
    <>
      <header className="pagehead"><div className="wrap"><h1>Scores</h1><p className="lede">Every EuroLeague game, round by round. Upcoming tip-offs show in your own time zone.</p></div></header>
      <section className="band tight"><div className="wrap">
        {round ? (
          <>
            <nav className="stepper" aria-label="Rounds">
              {prev ? <Link className="btn ghost small" href={`/scores?round=${encodeURIComponent(prev.round)}`} aria-label={`Previous: ${prev.round}`}>←</Link> : <span className="btn ghost small" aria-hidden="true" style={{ opacity: .3 }}>←</span>}
              <RoundSelect rounds={all.map((r) => ({ round: r.round, label: label(r) }))} value={round.round} />
              {next ? <Link className="btn ghost small" href={`/scores?round=${encodeURIComponent(next.round)}`} aria-label={`Next: ${next.round}`}>→</Link> : <span className="btn ghost small" aria-hidden="true" style={{ opacity: .3 }}>→</span>}
              <span className="muted small">{round.played} of {round.games} played</span>
            </nav>
            <Results results={results} clubs={clubs} reports={reports} />
          </>
        ) : <p className="muted">No games yet.</p>}
      </div></section>
    </>
  );
}
