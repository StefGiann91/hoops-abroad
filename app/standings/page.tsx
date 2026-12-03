import type { Metadata } from "next";
import Link from "next/link";
import Crest from "@/components/Crest";
import { clubBySlug } from "@/lib/clubs";
import { getStandings } from "@/lib/data";

export const metadata: Metadata = { title: "Standings", description: "EuroLeague standings: who's in the top six, the play-in and out." };
export const revalidate = 900;

export default async function Standings() {
  const feed = await getStandings();
  return (
    <>
      <header className="band pagehead"><div className="wrap"><h1>Standings</h1><p>The top six go straight to the playoffs. Seventh to tenth play the play-in. The rest are done for the season.</p></div></header>
      <section className="band"><div className="wrap">
        {feed.source === "sample" && <p className="sample">Sample table: these records are made up so you can see how the page works. The real table appears once a data feed is connected.</p>}
        {feed.error && <p className="sample">Standings are unavailable right now. {feed.error}</p>}
        <div className="scroll">
          <table className="standings">
            <thead><tr><th>#</th><th>Club</th><th className="n">GP</th><th className="n">W</th><th className="n">L</th><th className="n">Win %</th><th className="n">Diff</th></tr></thead>
            <tbody>
              {feed.data.map((r) => {
                const c = r.clubSlug ? clubBySlug(r.clubSlug) : undefined;
                const zone = r.rank <= 6 ? "z1" : r.rank <= 10 ? "z2" : "";
                const diff = r.pointsFor - r.pointsAgainst;
                return (
                  <tr key={r.name} className={zone}>
                    <td className="n">{r.rank}</td>
                    <td><span className="cl"><Crest club={c} name={r.name} logo={r.logo} size={24} />{c ? <Link href={`/clubs/${c.slug}`}>{r.name}</Link> : r.name}</span></td>
                    <td className="n">{r.played}</td><td className="n">{r.won}</td><td className="n">{r.lost}</td>
                    <td className="n">{r.played ? (r.won / r.played).toFixed(3).replace(/^0/, "") : "–"}</td>
                    <td className="n">{diff > 0 ? `+${diff}` : diff}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="key"><span className="k z1" />Playoffs (1–6) <span className="k z2" />Play-in (7–10)</p>
      </div></section>
    </>
  );
}
