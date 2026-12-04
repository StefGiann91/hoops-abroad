import type { Metadata } from "next";
import Link from "next/link";
import PostCard from "@/components/PostCard";
import { currentUser } from "@/lib/auth";
import { allClubs, gamesByIds, publishedPosts, type PostKind } from "@/lib/league";

export const metadata: Metadata = { title: "Blog", description: "EuroLeague game reports and weekly round-ups, written for American fans." };
export const dynamic = "force-dynamic";

const TABS: { key: string; label: string; kind?: PostKind }[] = [
  { key: "", label: "All" },
  { key: "reports", label: "Game reports", kind: "report" },
  { key: "weekly", label: "Weekly updates", kind: "update" },
];

export default async function Blog({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const type = (await searchParams).type ?? "";
  const tab = TABS.find((t) => t.key === type) ?? TABS[0];
  const [posts, clubs, me] = await Promise.all([publishedPosts(60, tab.kind), allClubs(), currentUser()]);
  const admin = me?.role === "admin";
  const games = await gamesByIds(posts.map((p) => p.game_id));
  const [first, ...rest] = posts;
  return (
    <>
      <header className="pagehead"><div className="wrap"><h1>Blog</h1><p className="lede">Game reports and weekly round-ups: what happened, who decided it and why it matters.</p></div></header>
      <section className="band"><div className="wrap">
        <div className="blogbar">
          <nav className="chips" aria-label="Filter posts">
            {TABS.map((t) => <Link key={t.key} className="chip" href={t.key ? `/blog?type=${t.key}` : "/blog"} aria-current={t === tab ? "page" : undefined}>{t.label}</Link>)}
          </nav>
          {admin && <Link className="btn small" href={tab.kind === "update" ? "/admin/posts/new?kind=update" : "/admin/posts/new"}>+ Write or upload a post</Link>}
        </div>
        {first ? (
          <>
            <PostCard post={first} game={first.game_id ? games[first.game_id] : undefined} clubs={clubs} lead />
            {rest.length > 0 && <div className="posts">{rest.map((p) => <PostCard key={p.id} post={p} game={p.game_id ? games[p.game_id] : undefined} clubs={clubs} />)}</div>}
          </>
        ) : (
          <p className="muted">{tab.kind === "update" ? "No weekly updates yet." : "No game reports yet."} {admin
            ? <>Only you can see this: <Link href={tab.kind === "update" ? "/admin/posts/new?kind=update" : "/admin/posts/new"}>write or upload the first one</Link>.</>
            : <>The first one is on its way. Until then, catch up on <Link href="/scores">this week&apos;s scores</Link>.</>}</p>
        )}
      </div></section>
    </>
  );
}
