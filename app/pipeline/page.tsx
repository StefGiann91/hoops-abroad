import type { Metadata } from "next";

export const metadata: Metadata = { title: "Europe to the NBA", description: "NBA stars who played professionally in Europe first." };

const ROAD = [
  { p: "Luka Dončić", f: "Real Madrid", d: "Played in the EuroLeague at 16 and was its MVP and Final Four MVP at 19, the season before the NBA draft." },
  { p: "Nikola Jokić", f: "Mega, Belgrade", d: "Developed in the ABA League. The 41st pick in 2014, later a multiple-time NBA MVP." },
  { p: "Giannis Antetokounmpo", f: "Filathlitikos", d: "Played in Greece's second division in Athens before the Bucks took a chance on him." },
  { p: "Victor Wembanyama", f: "Metropolitans 92", d: "Was MVP of France's top league before going first overall in 2023." },
  { p: "Manu Ginóbili", f: "Virtus Bologna", d: "Won the EuroLeague and Final Four MVP in 2001, then four rings with the Spurs." },
  { p: "Pau Gasol", f: "FC Barcelona", d: "Barcelona's homegrown big man, later a two-time NBA champion with the Lakers." },
  { p: "Dirk Nowitzki", f: "DJK Würzburg", d: "Played in Germany's second tier as a teenager before the Mavericks traded for him in 1998." },
  { p: "Tony Parker", f: "Paris Basket Racing", d: "Turned pro in Paris, then won four titles with the Spurs. Now owns ASVEL." },
  { p: "Arvydas Sabonis", f: "Žalgiris, Real Madrid", d: "A European legend for a decade before he finally joined the Trail Blazers in 1995." },
  { p: "Dražen Petrović", f: "Cibona Zagreb", d: "Led Cibona to two European titles in the 1980s before starring for the Nets." },
  { p: "Kristaps Porziņģis", f: "Sevilla", d: "Played in Spain's ACB as a teenager before the Knicks drafted him fourth in 2015." },
  { p: "Rudy Gobert", f: "Cholet", d: "Developed in France before becoming a multiple-time Defensive Player of the Year." },
];

export default function Pipeline() {
  return (
    <>
    <header className="pagehead"><div className="wrap">
      <h1>They played in Europe first</h1>
      <p className="lede">Before they were NBA stars, these players learned the game as professionals in Europe.</p>
    </div></header>
    <section className="band"><div className="wrap">
      <div className="road">{ROAD.map((r) => <div className="stop" key={r.p}><span className="from">{r.f}</span><div><b>{r.p}</b><p>{r.d}</p></div></div>)}</div>
    </div></section>
    </>
  );
}
