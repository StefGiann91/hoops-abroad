import type { Metadata } from "next";
import TrophyRoom from "@/components/TrophyRoom";

export const metadata: Metadata = { title: "History and trophies", description: "Every EuroLeague title, the dynasties, and the champions since 2000." };

export default function History() {
  return (
    <>
      <header className="band pagehead"><div className="wrap"><h1>History and trophies</h1><p>Europe has crowned a club champion since 1958. Since 1988 it&apos;s been decided at a Final Four: semifinals and a final over one weekend, in one city.</p></div></header>
      <section className="band"><div className="wrap"><TrophyRoom /></div></section>
    </>
  );
}
