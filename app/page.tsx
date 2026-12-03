import Link from "next/link";
import Arena from "@/components/Arena";
import Scoreboard from "@/components/Scoreboard";
import Signup from "@/components/Signup";
import { getGames } from "@/lib/data";

export const revalidate = 60;

export default async function Home() {
  const today = new Date().toISOString().slice(0, 10);
  const feed = await getGames(today);
  return (
    <>
      <header className="band pagehead hero">
        <div className="wrap">
          <div className="top">
            <h1>Your guide to the best basketball you&apos;re not watching</h1>
            <div>
              <p>Hoops Abroad helps American fans follow European basketball: live scores, the clubs, the derbies, the trophies and the next stars, in plain NBA language.</p>
              <div className="btns"><Link className="btn dark" href="/start-here">Start here</Link><Link className="btn ghost" href="/scores">Today&apos;s scores</Link></div>
            </div>
          </div>
          <Arena />
        </div>
      </header>

      <section className="band maple">
        <div className="wrap">
          <div className="headrow"><h2>Tonight in Europe</h2><Link href="/scores" className="more">All scores →</Link></div>
          <Scoreboard initialDate={today} initialFeed={feed} compact />
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2>Why follow Europe?</h2>
          <p className="lede">The NBA&apos;s best players increasingly grew up in these gyms. Here&apos;s what you get by following them now.</p>
          <div className="why">
            <div><b>See stars before the draft</b>Dončić, Jokić, Giannis and Wembanyama were all playing professionally in Europe before most NBA fans knew their names. <Link href="/pipeline">See the pipeline</Link>.</div>
            <div><b>Every game matters</b>There&apos;s no tanking and no load management. Clubs fight for a top-six spot, a play-in place and the Final Four weekend.</div>
            <div><b>Team basketball</b>Coaches run the show: lots of off-ball movement, physical defense, and set plays that NBA staffs now copy.</div>
            <div><b>The loudest buildings in sports</b>Athens, Belgrade, Istanbul and Kaunas bring flares, chants and derbies that go back generations.</div>
          </div>
        </div>
      </section>

      <section className="band maple">
        <div className="wrap">
          <h2>Find your way in</h2>
          <div className="tiles">
            <Link className="tile" href="/clubs"><b>Pick a club</b><span>Twenty clubs, filtered by what you care about: rivalries, atmosphere, contenders.</span><em>Browse clubs →</em></Link>
            <Link className="tile" href="/history"><b>Trophies and history</b><span>Who has won Europe, when, and the dynasties behind it.</span><em>Open the trophy cabinet →</em></Link>
            <Link className="tile" href="/standings"><b>Standings</b><span>Who&apos;s in the top six, who&apos;s in the play-in, who&apos;s out.</span><em>See the table →</em></Link>
            <Link className="tile" href="/watch"><b>How to watch</b><span>Tip-off times in your time zone and where to stream.</span><em>Plan your week →</em></Link>
          </div>
        </div>
      </section>
      <Signup />
    </>
  );
}
