import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Crest from "@/components/Crest";
import NewsletterForm from "@/components/NewsletterForm";
import PostCard, { KIND_LABEL, postDate } from "@/components/PostCard";
import { currentUser } from "@/lib/auth";
import { allClubs, crestFor, gamesByIds, postBySlug, postFiles, publishedPosts, readingMinutes } from "@/lib/league";
import { renderText } from "@/lib/markdown";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = await postBySlug((await params).slug);
  if (!p) return {};
  return {
    title: p.title, description: p.summary || undefined,
    openGraph: { type: "article", title: p.title, description: p.summary || undefined, url: `/blog/${p.slug}`, ...(p.cover ? { images: [`/files/${p.cover}`] } : {}) },
  };
}

const size = (n: number) => (n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);
function gameDay(d: string) {
  const [y, m, dd] = d.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, dd)).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" });
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const p = await postBySlug((await params).slug);
  if (!p) notFound();
  const [files, clubs, recent, games, me] = await Promise.all([postFiles(p.id), allClubs(), publishedPosts(4), gamesByIds([p.game_id]), currentUser()]);
  const game = p.game_id ? games[p.game_id] : undefined;
  const more = recent.filter((x) => x.id !== p.id).slice(0, 3);
  const moreGames = await gamesByIds(more.map((x) => x.game_id));
  const images = files.filter((f) => f.mime.startsWith("image/"));
  const docs = files.filter((f) => !f.mime.startsWith("image/"));
  const [cover, ...gallery] = images;
  const fin = !!game && game.home_score != null && game.away_score != null;
  const sides = game ? [
    { n: game.home_name, c: game.home_code, s: game.home_score, o: game.away_score, tag: "Home" },
    { n: game.away_name, c: game.away_code, s: game.away_score, o: game.home_score, tag: "Away" },
  ].map((s) => ({ ...s, club: crestFor(clubs, s.c, s.n) })) : [];
  return (
    <>
      <header className="pagehead"><div className="wrap">
        <Link href="/blog" className="back">← Blog</Link>
        {me?.role === "admin" && <Link href={`/admin/posts/${p.id}`} className="back" style={{ marginLeft: 20, color: "var(--accent)" }}>Edit this post</Link>}
        <p className="kicker">{[KIND_LABEL[p.kind] ?? "Post", p.round].filter(Boolean).join(" · ")}</p>
        <h1>{p.title}</h1>
        {p.summary && <p className="lede">{p.summary}</p>}
        <p className="muted small">{[postDate(p), p.author ? `By ${p.author}` : "", `${readingMinutes(p.body)} min read`].filter(Boolean).join(" · ")}</p>
      </div></header>
      <section className="band"><div className="wrap">
        {game && (
          <div className="card scorehead">
            {sides.map((s) => (
              <div key={s.tag} className={`shteam${fin && s.s! < s.o! ? " lost" : ""}`}>
                <Crest src={s.club?.crest} club={s.club?.catalog} name={s.n} size={56} />
                <span>{s.club ? <Link href={`/clubs/${s.club.key}`}>{s.club.name}</Link> : s.n}<small>{s.tag}</small></span>
                {fin && <b>{s.s}</b>}
              </div>
            ))}
            <p className="muted small">{[fin ? "Final" : "Not played yet", game.round, gameDay(game.played_on), game.venue].filter(Boolean).join(" · ")}</p>
          </div>
        )}
        {cover && (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="postcover" src={`/files/${cover.id}`} alt="" />
        )}
        <article className="prose" dangerouslySetInnerHTML={{ __html: renderText(p.body) }} />
        {gallery.length > 0 && (
          // eslint-disable-next-line @next/next/no-img-element
          <div className="gallery">{gallery.map((f) => <a key={f.id} href={`/files/${f.id}`}><img src={`/files/${f.id}`} alt={f.name} loading="lazy" /></a>)}</div>
        )}
        {docs.length > 0 && (
          <div className="attach prose"><h3 className="h3">Files</h3>{docs.map((f) => <a key={f.id} href={`/files/${f.id}`}><span>{f.name}</span><span className="muted small">{size(f.size)}</span></a>)}</div>
        )}
        <div className="card" style={{ marginTop: 40, maxWidth: 720 }}>
          <h2 className="h3">The EuroLeague in 5 minutes a week.</h2>
          <p className="muted">Every round&apos;s results, one club to know and one prospect to watch. Free.</p>
          <NewsletterForm source="post" />
        </div>
      </div></section>
      {more.length > 0 && (
        <section className="band alt"><div className="wrap">
          <div className="headrow"><h2 className="h2">More from the blog</h2><Link className="more" href="/blog">All posts →</Link></div>
          <div className="posts">{more.map((x) => <PostCard key={x.id} post={x} game={x.game_id ? moreGames[x.game_id] : undefined} clubs={clubs} />)}</div>
        </div></section>
      )}
    </>
  );
}
