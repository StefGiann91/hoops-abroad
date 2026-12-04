import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ClubMap from "@/components/ClubMap";
import Crest from "@/components/Crest";
import Results from "@/components/Results";
import MakeMine from "@/components/MakeMine";
import { allClubs, clubResults, findClub, reportLinks, roster } from "@/lib/league";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ key: string }> }): Promise<Metadata> {
  const c = await findClub((await params).key);
  return c ? { title: c.name, description: c.catalog?.blurb ?? `${c.name}: roster, results and history.` } : {};
}

export default async function ClubPage({ params }: { params: Promise<{ key: string }> }) {
  const c = await findClub((await params).key);
  if (!c) notFound();
  const [clubs, players, results, reports] = await Promise.all([allClubs(), roster(c.code), clubResults(c.code, c.name), reportLinks()]);
  const cat = c.catalog;
  const rivals = (cat?.rivals ?? []).map((r) => clubs.find((x) => x.key === r)).filter((x) => !!x);
  const pins = clubs.filter((x) => x.lat != null).map((x) => ({ key: x.key, name: x.name, lat: x.lat!, lon: x.lon!, crest: x.crest }));
  return (
    <>
      <header className="pagehead clubhead" style={{ ["--club" as string]: cat ? (cat.colors[0] === "#ffffff" ? cat.colors[1] : cat.colors[0]) : "var(--accent)" }}>
        <span className="watermark" aria-hidden="true">{cat?.short ?? c.code}</span>
        <div className="wrap">
          <Link href="/clubs" className="back">← All clubs</Link>
          <div className="ch">
            <span className="floaty"><Crest src={c.crest} club={cat} name={c.name} size={104} /></span>
            <div>
              <h1>{c.name}</h1>
              <p className="lede">{[c.city, c.country].filter(Boolean).join(", ")}{c.arena ? ` · ${c.arena}` : ""}</p>
              <MakeMine team={{ key: c.key, code: c.code, color: cat ? (cat.colors[0] === "#ffffff" ? cat.colors[1] : cat.colors[0]) : "#3d7bff" }} />
            </div>
          </div>
        </div>
      </header>

      <section className="band"><div className="wrap clubgridpage">
        <div>
          {cat ? (
            <>
              <p className="lede">{cat.blurb}</p>
              {cat.story.map((p, i) => <p key={i}>{p}</p>)}
              {rivals.length > 0 && <p><b>Rivals:</b> {rivals.map((r, i) => <span key={r.key}>{i > 0 && ", "}<Link href={`/clubs/${r.key}`}>{r.name}</Link></span>)}</p>}
              {cat.nba.length > 0 && <p><b>Went on to the NBA:</b> {cat.nba.join(", ")}</p>}
            </>
          ) : <p className="muted">We haven&apos;t written this club&apos;s history yet.</p>}

          <h2 className="h2 sec">Roster</h2>
          {players.length ? (
            <div className="scroll"><table className="table stack">
              <thead><tr><th className="n">#</th><th>Player</th><th>Position</th><th>Nationality</th><th>Height</th></tr></thead>
              <tbody>{players.map((p, i) => (
                <tr key={i}>
                  <td className="n" data-l="#">{p.number}</td>
                  <td data-l="Player"><span className="cl">{p.image_url
                    // eslint-disable-next-line @next/next/no-img-element
                    ? <img src={p.image_url} alt="" width={32} height={32} className="head" loading="lazy" /> : null}<b>{p.name}</b></span></td>
                  <td data-l="Position">{p.position}</td><td data-l="Nationality">{p.nationality}</td><td data-l="Height">{p.height}</td>
                </tr>
              ))}</tbody>
            </table></div>
          ) : <p className="muted">The roster appears after the next sync with the EuroLeague.</p>}

          <h2 className="h2 sec">Recent results</h2>
          <Results results={results} clubs={clubs} reports={reports} />
        </div>

        <aside className="side">
          <div className="card glow">
            <h3 className="h3">EuroLeague titles</h3>
            <div className="bignum" data-count={cat?.titles.length ?? 0}>{cat?.titles.length ?? 0}</div>
            {cat?.titles.length ? <div className="cups">{cat.titles.map((y) => <span key={y} className="cup"><Cup />{y}</span>)}</div> : <p className="muted small">Still chasing a first European title.</p>}
            <p className="muted small">European Cup and EuroLeague, through 2025. <Link href="/history">Trophy cabinet →</Link></p>
          </div>
          {c.lat != null && (
            <div className="card mapcard">
              <h3 className="h3">Where they play</h3>
              <ClubMap pins={pins} focus={c.key} width={420} height={300} />
            </div>
          )}
        </aside>
      </div></section>
    </>
  );
}

function Cup() {
  return (
    <svg viewBox="0 0 24 28" width="22" height="26" aria-hidden="true">
      <path d="M5 2h14v7a7 7 0 0 1-14 0Z" fill="#f5b42a" /><path d="M5 4H1v2a5 5 0 0 0 5 5M19 4h4v2a5 5 0 0 1-5 5" fill="none" stroke="#f5b42a" strokeWidth="1.6" />
      <path d="M10 16h4v5h-4Z" fill="#c98f1f" /><rect x="6" y="21" width="12" height="5" rx="1" fill="#8a6418" />
    </svg>
  );
}
