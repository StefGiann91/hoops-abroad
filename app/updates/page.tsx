import type { Metadata } from "next";
import Link from "next/link";
import { publishedPosts } from "@/lib/league";

export const metadata: Metadata = { title: "Weekly updates", description: "Every round of the EuroLeague, written up for American fans." };
export const dynamic = "force-dynamic";

const date = (d: string | null) => (d ? new Date(d).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }) : "");

export default async function Updates() {
  const posts = await publishedPosts();
  return (
    <>
      <header className="pagehead"><div className="wrap"><h1>Weekly updates</h1><p className="lede">Every round, written up: results, storylines, files and stats.</p></div></header>
      <section className="band"><div className="wrap">
        {posts.length ? (
          <div className="posts">
            {posts.map((p) => (
              <Link key={p.id} href={`/updates/${p.slug}`} className="card post">
                <span className="kicker">{p.round || "Update"}</span>
                <b>{p.title}</b>
                {p.summary && <span className="muted">{p.summary}</span>}
                <span className="muted small">{date(p.published_at ?? p.created_at)}</span>
              </Link>
            ))}
          </div>
        ) : <p className="muted">No updates yet. The first one is on its way.</p>}
      </div></section>
    </>
  );
}
