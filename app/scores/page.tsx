import type { Metadata } from "next";
import Link from "next/link";
import Results from "@/components/Results";
import { allClubs, resultsForRound, rounds } from "@/lib/league";

export const metadata: Metadata = { title: "Results", description: "EuroLeague results by round." };
export const dynamic = "force-dynamic";

export default async function Scores({ searchParams }: { searchParams: Promise<{ round?: string }> }) {
  const all = await rounds();
  const want = (await searchParams).round;
  const round = all.find((r) => r.round === want)?.round ?? all[0]?.round;
  const [clubs, results] = await Promise.all([allClubs(), round ? resultsForRound(round) : Promise.resolve([])]);
  return (
    <>
      <header className="pagehead"><div className="wrap"><h1>Results</h1><p className="lede">Every EuroLeague game, round by round.</p></div></header>
      <section className="band"><div className="wrap">
        {all.length > 0 && (
          <nav className="chips scrollx" aria-label="Rounds">
            {all.map((r) => <Link key={r.round} className="chip" aria-current={r.round === round ? "page" : undefined} href={`/scores?round=${encodeURIComponent(r.round)}`}>{r.round}</Link>)}
          </nav>
        )}
        {round ? <><h2 className="h2" style={{ margin: "20px 0 16px" }}>{round}</h2><Results results={results} clubs={clubs} /></> : <p className="muted">No results have been posted yet.</p>}
      </div></section>
    </>
  );
}
