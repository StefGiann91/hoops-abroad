import Link from "next/link";
import Crest from "@/components/Crest";
import NewsletterForm from "@/components/NewsletterForm";
import Results from "@/components/Results";
import { allClubs, crestFor, latestResults, publishedPosts, standings } from "@/lib/league";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [clubs, results, posts, table] = await Promise.all([allClubs(), latestResults(6), publishedPosts(4), standings()]);
  const [lead, ...more] = posts;
  return (
    <>
      <section className="hero">
        <div className="wrap herogrid">
          <div>
            <h1>European basketball, explained for American fans.</h1>
            <p className="lede">Weekly EuroLeague results, standings, every club&apos;s roster and history, and the next stars before they reach the NBA.</p>
            <div className="btns"><Link className="btn" href="/signup">Join free</Link><Link className="btn ghost" href="/start-here">New here? Start with the guide</Link></div>
          </div>
          <div className="card latest">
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
          <h2 className="h2">Find your way in</h2>
          <div className="tiles">
            <Link className="card tile" href="/clubs"><b>Pick a club</b><span className="muted">Every EuroLeague club with its roster, history and trophies.</span></Link>
            <Link className="card tile" href="/history"><b>Trophy cabinet</b><span className="muted">Who has won Europe, and when.</span></Link>
            <Link className="card tile" href="/watch"><b>How to watch</b><span className="muted">Tip-off times in your time zone.</span></Link>
            <Link className="card tile" href="/pipeline"><b>Europe to the NBA</b><span className="muted">Stars who played here first.</span></Link>
          </div>
        </div>
      </section>
    </>
  );
}
