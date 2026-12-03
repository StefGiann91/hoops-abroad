import type { Metadata } from "next";
import Scoreboard from "@/components/Scoreboard";
import { getGames } from "@/lib/data";

export const metadata: Metadata = { title: "Scores", description: "EuroLeague scores and live games, with tip-off times in your time zone." };
export const revalidate = 30;

export default async function Scores() {
  const today = new Date().toISOString().slice(0, 10);
  const feed = await getGames(today);
  return (
    <>
      <header className="band pagehead"><div className="wrap"><h1>Scores</h1><p>Every EuroLeague game, live scores while they&apos;re on, and tip-off times in your time zone.</p></div></header>
      <section className="band"><div className="wrap"><Scoreboard initialDate={today} initialFeed={feed} /></div></section>
    </>
  );
}
