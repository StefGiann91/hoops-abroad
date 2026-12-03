import type { Metadata } from "next";
import Link from "next/link";
import TimeConverter from "@/components/TimeConverter";

export const metadata: Metadata = { title: "How to watch", description: "When EuroLeague games tip off in US time zones, and where to stream them." };

export default function Watch() {
  return (
    <>
      <header className="band pagehead"><div className="wrap"><h1>How to watch from the US</h1><p>Most EuroLeague games tip off around lunchtime on the East Coast and mid-morning out West, Tuesday to Friday.</p></div></header>
      <section className="band maple"><div className="wrap split">
        <TimeConverter />
        <div>
          <h2>Where to stream</h2>
          <p>The league&apos;s official streaming pass, EuroLeague TV, carries every game live and on demand. US TV and streaming deals change from season to season, so check the league&apos;s website for what&apos;s available where you live.</p>
          <h2 style={{ marginTop: 28 }}>A good first week</h2>
          <ol className="steps">
            <li><b>Pick one club.</b> <Link href="/clubs">Browse by style</Link> and follow its next game.</li>
            <li><b>Watch one derby.</b> Athens, Belgrade, Istanbul or Madrid against Barcelona.</li>
            <li><b>Catch up on replays.</b> Games are long over by the time you get home from work, so watch the replay that evening.</li>
            <li><b>Check the table.</b> <Link href="/standings">Standings</Link> tell you which games matter.</li>
          </ol>
        </div>
      </div></section>
    </>
  );
}
