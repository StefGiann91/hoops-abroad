import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Crest from "@/components/Crest";
import { CLUBS, clubBySlug } from "@/lib/clubs";

export function generateStaticParams() {
  return CLUBS.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const c = clubBySlug((await params).slug);
  return c ? { title: c.name, description: c.blurb } : {};
}

export default async function ClubPage({ params }: { params: Promise<{ slug: string }> }) {
  const c = clubBySlug((await params).slug);
  if (!c) notFound();
  const rivals = c.rivals.map(clubBySlug).filter((x) => !!x);
  return (
    <>
      <header className="band clubhead" style={{ ["--cmain" as string]: c.colors[0], ["--ctrim" as string]: c.colors[1] }}>
        <div className="wrap">
          <Link href="/clubs" className="back">← All clubs</Link>
          <div className="ch">
            <Crest club={c} size={96} />
            <div><h1>{c.name}</h1><p>{c.city}, {c.country} · {c.league}</p></div>
          </div>
        </div>
      </header>
      <section className="band"><div className="wrap clubbody">
        <div>
          <p className="lede">{c.blurb}</p>
          {c.story.map((p, i) => <p key={i}>{p}</p>)}
          {rivals.length > 0 && <><h3 style={{ marginTop: 24 }}>Rivals</h3><p>{rivals.map((r, i) => <span key={r.slug}>{i > 0 && ", "}<Link href={`/clubs/${r.slug}`}>{r.name}</Link></span>)}</p></>}
          {c.nba.length > 0 && <><h3 style={{ marginTop: 24 }}>Played here, played in the NBA</h3><ul className="nba">{c.nba.map((n) => <li key={n}>{n}</li>)}</ul></>}
          <p className="note" style={{ marginTop: 24 }}>Our own badge in club colours, not the official crest.</p>
        </div>
        <aside className="cab">
          <h3>EuroLeague titles</h3>
          <div className="big">{c.titles.length}</div>
          {c.titles.length ? (
            <div className="cups">{c.titles.map((y) => <span key={y} className="cup"><svg viewBox="0 0 24 28" width="26" height="30" aria-hidden="true"><path d="M5 2h14v7a7 7 0 0 1-14 0Z" fill="#e8b43a" stroke="#8a5a00" /><path d="M5 4H1v2a5 5 0 0 0 5 5M19 4h4v2a5 5 0 0 1-5 5" fill="none" stroke="#8a5a00" strokeWidth="1.6" /><path d="M10 16h4v5h-4Z" fill="#c98f1f" /><rect x="6" y="21" width="12" height="5" rx="1" fill="#5b3a10" /></svg>{y}</span>)}</div>
          ) : <p>Still chasing its first European title.</p>}
          <p className="note">Through the 2025 season. <Link href="/history">Full trophy cabinet →</Link></p>
        </aside>
      </div></section>
    </>
  );
}
