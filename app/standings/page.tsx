import type { Metadata } from "next";
import Link from "next/link";
import Crest from "@/components/Crest";
import { allClubs, crestFor, standings } from "@/lib/league";

export const metadata: Metadata = { title: "Standings", description: "EuroLeague regular-season standings." };
export const dynamic = "force-dynamic";

export default async function Standings() {
  const [clubs, rows] = await Promise.all([allClubs(), standings()]);
  return (
    <>
      <header className="pagehead"><div className="wrap"><h1>Standings</h1><p className="lede">Top six go to the playoffs. Seventh to tenth play the play-in.</p></div></header>
      <section className="band"><div className="wrap">
        {rows.length ? (
          <>
            <div><table className="table">
              <thead><tr><th className="n">#</th><th>Club</th><th className="n opt">GP</th><th className="n">W</th><th className="n">L</th><th className="n opt">Win %</th><th className="n opt">PF</th><th className="n opt">PA</th><th className="n">Diff</th><th className="formh">Last 5</th></tr></thead>
              <tbody>{rows.map((s, i) => {
                const c = crestFor(clubs, s.code, s.name);
                const d = s.pf - s.pa;
                return (
                  <tr key={s.name} className={i < 6 ? "z1" : i < 10 ? "z2" : ""} data-code={s.code ?? undefined}>
                    <td className="n">{i + 1}</td>
                    <td><span className="cl"><Crest src={c?.crest} club={c?.catalog} name={s.name} size={24} />{c ? <Link href={`/clubs/${c.key}`}>{c.name}</Link> : s.name}</span></td>
                    <td className="n opt">{s.played}</td><td className="n">{s.won}</td><td className="n">{s.lost}</td>
                    <td className="n opt"><span className="pct"><span className="pbar" aria-hidden="true"><span style={{ ["--w" as string]: `${(s.won / s.played) * 100}%` }} /></span>{(s.won / s.played).toFixed(3).replace(/^0/, "")}</span></td>
                    <td className="n opt">{s.pf}</td><td className="n opt">{s.pa}</td><td className="n">{d > 0 ? `+${d}` : d}</td>
                    <td><span className="form" aria-label={s.form?.length ? `Last ${s.form.length}: ${s.form.join(" ")}` : undefined}>{(s.form ?? []).map((f, j) => <i key={j} className={f === "W" ? "w" : "l"} title={f === "W" ? "Win" : "Loss"} />)}</span></td>
                  </tr>
                );
              })}</tbody>
            </table></div>
            <p className="key"><span className="k z1" />Playoffs <span className="k z2" />Play-in</p>
            <p className="muted small">{rows[0]?.form ? "The official EuroLeague table, updated after every game. Teams level on wins are split by their head-to-head results, as the league does." : "Worked out from the results on this site until the official table loads."} Last 5 runs from oldest to most recent.</p>
          </>
        ) : <p className="muted">The table appears once results are posted.</p>}
      </div></section>
    </>
  );
}
