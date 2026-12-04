import Link from "next/link";
import Crest from "@/components/Crest";
import NewsletterForm from "@/components/NewsletterForm";
import Results from "@/components/Results";
import Ticker from "@/components/Ticker";
import { CLUBS } from "@/lib/clubs";
import { allClubs, crestFor, latestResults, publishedPosts, standings } from "@/lib/league";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [clubs, results, posts, table] = await Promise.all([allClubs(), latestResults(6), publishedPosts(4), standings()]);
  const [lead, ...more] = posts;
  const countries = new Set(CLUBS.map((c) => c.country)).size;
  const titles = CLUBS.reduce((n, c) => n + c.titles.length, 0);
  const nba = CLUBS.reduce((n, c) => n + c.nba.length, 0);
  const rail = [...clubs].sort((a, b) => (b.catalog?.titles.length ?? 0) - (a.catalog?.titles.length ?? 0));
  const words = ["European", "basketball,", "explained", "for"];
  return (
    <>
      <Ticker results={results} clubs={clubs} />
      <section className="hero">
        <video className="herovid" autoPlay muted loop playsInline preload="metadata" poster="/img/hero.jpg" aria-hidden="true">
          <source src="/img/hero.mp4" type="video/mp4" />
        </video>
        <div className="heroglow" aria-hidden="true" />
        <div className="wrap herogrid">
          <div>
            <p className="eyebrow"><span className="dot" />The EuroLeague, in plain English</p>
            <h1 className="headline">
              {[...words, "American", "fans."].map((w, i) => <span key={w}><span className={i > 3 ? "w grad" : "w"} style={{ ["--i" as string]: i }}>{w}</span>{i < 5 ? " " : ""}</span>)}
            </h1>
            <p className="lede">Weekly EuroLeague results, standings, every club&apos;s roster and history, and the next stars before they reach the NBA.</p>
            <div className="btns"><Link className="btn" href="/signup">Join free</Link><Link className="btn ghost" href="/start-here">New here? Start with the guide</Link></div>
            <Link href="/watch" className="tipoff"><span>Most games tip off</span> <b>19:00–21:00 CET</b> <span>=</span> <b>1–3 PM ET</b> <span className="arr">→</span></Link>
          </div>
          <div className="card latest glow">
            {lead ? (
              <Link href={`/updates/${lead.slug}`} className="leadpost">
                <span className="kicker">{lead.round || "Latest update"}</span>
                <h2 className="h2">{lead.title}</h2>
                {lead.summary && <p className="muted">{lead.summary}</p>}
                <span className="more">Read the update →</span>
              </Link>
            ) : (
              <div className="leadpost"><span className="kicker">Weekly updates</span><h2 className="h2">The first weekly update is on its way.</h2><p className="muted">Subscribe and we&apos;ll send it to you.</p><NewsletterForm source="home" /></div>
            )}
          </div>
        </div>
      </section>

      <div className="glassfloor" aria-hidden="true"><span /></div>
      <section className="statstrip-wrap">
        <div className="wrap statstrip">
          <div><b data-count={clubs.length}>{clubs.length}</b><span>clubs</span></div>
          <div><b data-count={countries}>{countries}</b><span>countries</span></div>
          <div><b data-count={titles}>{titles}</b><span>European titles between them</span></div>
          <div><b data-count={nba}>{nba}</b><span>NBA players they produced (and counting)</span></div>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <div className="headrow"><h2 className="h2">Latest results</h2><Link className="more" href="/scores">All results →</Link></div>
          <Results results={results} clubs={clubs} />
        </div>
      </section>

      <section className="band alt">
        <div className="wrap split">
          <div>
            <div className="headrow"><h2 className="h2">Standings</h2><Link className="more" href="/standings">Full table →</Link></div>
            {table.length ? (
              <ol className="mini">
                {table.slice(0, 8).map((s, i) => {
                  const c = crestFor(clubs, s.code, s.name);
                  return <li key={s.name}><span className="rk">{i + 1}</span><Crest src={c?.crest} club={c?.catalog} name={s.name} size={22} />{c ? <Link href={`/clubs/${c.key}`}>{s.name}</Link> : s.name}<b>{s.won}–{s.lost}</b></li>;
                })}
              </ol>
            ) : <p className="muted">The table appears once results are in.</p>}
          </div>
          <div>
            <div className="headrow"><h2 className="h2">More updates</h2><Link className="more" href="/updates">All updates →</Link></div>
            {more.length ? (
              <ul className="postlist">{more.map((p) => <li key={p.id}><Link href={`/updates/${p.slug}`}><b>{p.title}</b><span className="muted small">{p.round}</span></Link></li>)}</ul>
            ) : <p className="muted">Weekly write-ups, files and results will collect here.</p>}
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <div className="headrow"><h2 className="h2">Meet the clubs</h2><Link className="more" href="/clubs">See all {clubs.length} →</Link></div>
        <div className="rail">
          {rail.map((c) => {
            const cat = c.catalog;
            const col = cat ? (cat.colors[0] === "#ffffff" ? cat.colors[1] : cat.colors[0]) : "#3d7bff";
            return (
              <Link key={c.key} href={`/clubs/${c.key}`} className="railcard glow tilt" style={{ ["--club" as string]: col }}>
                <span className="rcode" aria-hidden="true">{cat?.short ?? c.code}</span>
                <Crest src={c.crest} club={cat} name={c.name} size={64} />
                <b>{c.name}</b>
                <small>{[c.city, c.country].filter(Boolean).join(", ")}</small>
                <span className="rtitles">{cat?.titles.length ? `${cat.titles.length}× champion` : "Chasing a first title"}</span>
              </Link>
            );
          })}
        </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2 className="h2">Find your way in</h2>
          <div className="tiles">
            <Link className="card tile glow tilt" href="/clubs"><Icon name="arena" /><b>Pick a club</b><span className="muted">Every EuroLeague club with its roster, history and trophies.</span></Link>
            <Link className="card tile glow tilt" href="/history"><Icon name="cup" /><b>Trophy cabinet</b><span className="muted">Who has won Europe, and when.</span></Link>
            <Link className="card tile glow tilt" href="/watch"><Icon name="clock" /><b>How to watch</b><span className="muted">Tip-off times in your time zone.</span></Link>
            <Link className="card tile glow tilt" href="/pipeline"><Icon name="plane" /><b>Europe to the NBA</b><span className="muted">Stars who played here first.</span></Link>
          </div>
        </div>
      </section>
    </>
  );
}

const PATHS: Record<string, string> = {
  arena: "M3 10c0-3 4-5 9-5s9 2 9 5v6c0 2-4 4-9 4s-9-2-9-4zM3 10c0 2 4 4 9 4s9-2 9-4M8 13.6V19M16 13.6V19",
  cup: "M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3M12 14v4M8 20h8",
  clock: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2",
  plane: "M2 13l20-8-6 16-4-6-6 2zM12 15l4-5",
};
function Icon({ name }: { name: string }) {
  return <span className="ticon" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={PATHS[name]} /></svg></span>;
}
