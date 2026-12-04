import Link from "next/link";
import Crest from "@/components/Crest";
import GlassCourt, { type FloorTeam } from "@/components/GlassCourt";
import MyTeam, { type TeamLite } from "@/components/MyTeam";
import PostCard from "@/components/PostCard";
import Results from "@/components/Results";
import { allClubs, crestFor, currentRound, gamesByIds, publishedPosts, reportLinks, resultsForRound, rounds, standings, teamGlances, upcomingGames } from "@/lib/league";

export const dynamic = "force-dynamic";

const colorOf = (c: { catalog?: { colors: [string, string] } }) => c.catalog ? (c.catalog.colors[0] === "#ffffff" ? c.catalog.colors[1] : c.catalog.colors[0]) : "#3d7bff";

// Colours that read well as light: skip near-white and near-black, so a black-and-white club
// still lights the arena (in silver) instead of turning it dark.
function floorColors(colors?: [string, string]): [string, string] {
  const lum = (h: string) => { const n = parseInt(h.slice(1), 16); return (0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255; };
  const vivid = (colors ?? []).filter((c) => { const l = lum(c); return l > 0.12 && l < 0.92; });
  const main = vivid[0] ?? "#8fa3c4";
  const second = vivid[1] ?? (colors?.some((c) => lum(c) >= 0.92) ? "#e8eef8" : "#2a3550");
  return [main, second];
}

export default async function Home() {
  const [clubs, all, table, posts, glances, upcoming, reports] = await Promise.all([allClubs(), rounds(), standings(), publishedPosts(3), teamGlances(), upcomingGames(6), reportLinks()]);
  const postGames = await gamesByIds(posts.map((p) => p.game_id));
  const round = currentRound(all);
  const games = round ? await resultsForRound(round.round) : [];
  const teams: TeamLite[] = clubs.map((c) => ({ key: c.key, code: c.code, name: c.name, place: [c.city, c.country].filter(Boolean).join(", "), crest: c.crest, color: colorOf(c), short: c.catalog?.short ?? (c.code ?? "").slice(0, 3) }));
  const ranks = Object.fromEntries(table.map((s, i) => [s.code ?? s.name, { rank: i + 1, won: s.won, lost: s.lost }]));
  const formOf = Object.fromEntries(table.map((s) => [s.code ?? s.name, s.form ?? []]));
  // Everything the arena shows for each club: colours, crest, place, form and next game.
  const floor: FloorTeam[] = clubs.map((c) => {
    const [a, b] = floorColors(c.catalog?.colors);
    const r = c.code ? ranks[c.code] : undefined;
    const n = c.code ? glances[c.code]?.next : null;
    const home = n ? n.home_code === c.code : false;
    const oppCode = n ? (home ? n.away_code : n.home_code) : null;
    const opp = oppCode ? clubs.find((x) => x.code === oppCode) : undefined;
    return {
      key: c.key, code: c.code, name: c.name, crest: c.crest, c1: a, c2: b,
      rank: r?.rank, won: r?.won, lost: r?.lost, form: c.code ? formOf[c.code] : [],
      next: n ? { id: n.id, home, opp: opp?.name ?? (home ? n.away_name : n.home_name), oppKey: opp?.key ?? null, tip: n.tip_at } : null,
    };
  });

  return (
    <>
      <section className="hero2">
        <div className="wrap herogrid2">
          <div>
            <h1 className="headline">
              {["The", "best", "basketball", "you\u2019re", "not", "watching."].map((w, i) => <span key={w}><span className={i > 2 ? "w grad" : "w"} style={{ ["--i" as string]: i }}>{w}</span>{i < 5 ? " " : ""}</span>)}
            </h1>
            <p className="lede">The EuroLeague explained for hoop fans, by hoop fans who&apos;ve followed it for 25+ years.</p>
            {/* No podcast page yet: until there is one, the podcast button takes people to the email signup. */}
            <div className="btns"><Link className="btn" href="#scores">Catch up fast</Link><Link className="btn ghost" href="#signup">Listen to the podcast</Link></div>
            <Link href="/watch" className="tipoff"><span>Most games tip off</span> <b>19:00–21:00 CET</b> <span>=</span> <b>1–3 PM ET</b> <span className="arr">→</span></Link>
          </div>
          <GlassCourt teams={floor} />
        </div>
      </section>

      <section className="band tight"><div className="wrap"><MyTeam teams={teams} glances={glances} ranks={ranks} /></div></section>

      <section className="band tight" id="scores"><div className="wrap">
        <div className="headrow"><h2 className="h2">{round ? round.round : "Scores"}</h2><Link className="more" href="/scores">All rounds →</Link></div>
        <Results results={games} clubs={clubs} reports={reports} />
      </div></section>

      <section className="band alt"><div className="wrap split">
        <div>
          <div className="headrow"><h2 className="h2">Standings</h2><Link className="more" href="/standings">Full table →</Link></div>
          {table.length ? (
            <ol className="mini">
              {table.slice(0, 10).map((s, i) => {
                const c = crestFor(clubs, s.code, s.name);
                return <li key={s.name} data-code={s.code ?? undefined}><span className="rk">{i + 1}</span><Crest src={c?.crest} club={c?.catalog} name={s.name} size={24} />{c ? <Link href={`/clubs/${c.key}`}>{c.name}</Link> : s.name}<b>{s.won}–{s.lost}</b></li>;
              })}
            </ol>
          ) : <p className="muted">The table appears once games are played.</p>}
        </div>
        <div>
          <div className="headrow"><h2 className="h2">Coming up</h2><Link className="more" href="/scores">Schedule →</Link></div>
          <Results results={upcoming} clubs={clubs} compact />
        </div>
      </div></section>

      {posts.length > 0 && (
        <section className="band"><div className="wrap">
          <div className="headrow"><h2 className="h2">From the blog</h2><Link className="more" href="/blog">All posts →</Link></div>
          <div className="posts">{posts.map((p) => <PostCard key={p.id} post={p} game={p.game_id ? postGames[p.game_id] : undefined} clubs={clubs} />)}</div>
        </div></section>
      )}
    </>
  );
}
