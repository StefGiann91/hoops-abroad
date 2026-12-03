import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Start here", description: "How European basketball works, explained for NBA fans." };

const GLOSSARY: [string, string][] = [
  ["Final Four", "The season's last weekend: two semifinals and a final in one city. One game each, no series."],
  ["Play-in", "Teams seventh to tenth play off for the last two playoff spots, as in the NBA."],
  ["Double-round robin", "Every team plays every other team twice, home and away. No conferences."],
  ["Derby", "A game between rivals from the same city or country, like Olympiacos against Panathinaikos."],
  ["Licence", "Some clubs hold long-term places in the EuroLeague; others qualify through results."],
  ["Relegation", "In domestic leagues, the worst teams drop to the division below and the best of that division come up."],
  ["Import", "A player from outside the country. Domestic leagues limit how many a team can use."],
  ["PIR", "Performance Index Rating, Europe's all-in-one box-score stat."],
];

export default function StartHere() {
  return (
    <>
      <header className="pagehead"><div className="wrap"><h1>Start here: how European basketball works</h1><p>Most top European clubs play two seasons at once: their country&apos;s league on weekends and a continental competition midweek. Here&apos;s the map.</p></div></header>
      <section className="band alt"><div className="wrap split">
        <div>
          <h2>Who plays where</h2>
          <div className="ladder">
            <div className="rung top"><span className="tag">Top tier</span><strong>EuroLeague</strong><span>The continent&apos;s elite: about 20 clubs, one long regular season, then play-in, playoffs and a Final Four weekend in May. Think of it as the NBA of Europe.</span></div>
            <div className="rung"><span className="tag">Second tier</span><strong>EuroCup</strong><span>The level below, run by the same organization. Its champion earns a EuroLeague spot.</span></div>
            <div className="rung"><span className="tag">FIBA&apos;s cup</span><strong>Basketball Champions League</strong><span>A separate competition run by FIBA, with strong clubs from many smaller leagues.</span></div>
            <div className="rung"><span className="tag">Weekends</span><strong>Domestic leagues</strong><span>Spain&apos;s ACB, Türkiye&apos;s BSL, Greece&apos;s GBL, Italy&apos;s LBA, France&apos;s LNB, and the regional ABA League in the Balkans.</span></div>
            <div className="rung new"><span className="tag">Coming</span><strong>NBA Europe</strong><span>The NBA and FIBA are working on a new European league. We&apos;ll explain each step as it&apos;s announced.</span></div>
          </div>
        </div>
        <div>
          <h2>A EuroLeague season</h2>
          <p>Every team plays every other team home and away, so the regular season runs about 38 games from October to April.</p>
          <div className="season" aria-label="Season calendar">
            <div className="rs"><b>Oct</b>Season opens</div><div className="rs"><b>Nov</b>Regular season</div><div className="rs"><b>Dec</b>Regular season</div><div className="rs"><b>Jan</b>Regular season</div>
            <div className="rs"><b>Feb</b>Regular season</div><div className="rs"><b>Mar</b>Regular season</div><div className="po"><b>Apr</b>Play-in, playoffs</div><div className="ff"><b>May</b>Final Four</div>
          </div>
          <p style={{ marginTop: 18 }}>The top six go straight to best-of-five playoff series. Seventh to tenth go through the play-in. The four series winners meet at the Final Four.</p>
          <div className="btns"><Link className="btn" href="/standings">See the standings</Link></div>
        </div>
      </div></section>
      <section className="band"><div className="wrap">
        <h2>Words you&apos;ll hear</h2>
        <dl className="gloss">{GLOSSARY.map(([t, d]) => <div key={t} style={{ display: "contents" }}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
        <div className="tiles">
          <Link className="card tile" href="/rules"><b>Rule differences</b><span>Shorter games, five fouls, a closer three-point line.</span><span className="more">Read the rules →</span></Link>
          <Link className="card tile" href="/clubs"><b>Pick a club</b><span>Find a team that suits how you like to watch.</span><span className="more">Browse clubs →</span></Link>
          <Link className="card tile" href="/watch"><b>How to watch</b><span>When games tip off for you, and where to stream.</span><span className="more">Plan your week →</span></Link>
        </div>
      </div></section>
    </>
  );
}
