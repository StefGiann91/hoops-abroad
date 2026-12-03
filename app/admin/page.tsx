import Link from "next/link";
import { q } from "@/lib/db";

export default async function AdminHome() {
  const [[c], posts, sync] = await Promise.all([
    q<{ posts: number; drafts: number; results: number; clubs: number; players: number; subs: number; users: number }>(`select
      (select count(*) from posts where published)::int as posts, (select count(*) from posts where not published)::int as drafts,
      (select count(*) from results)::int as results, (select count(*) from clubs)::int as clubs, (select count(*) from players)::int as players,
      (select count(*) from subscribers where unsubscribed_at is null)::int as subs, (select count(*) from users)::int as users`),
    q<{ id: number; title: string; round: string; published: boolean; updated_at: Date }>("select id, title, round, published, updated_at from posts order by updated_at desc limit 20"),
    q<{ value: string }>("select value from settings where key = 'last_sync'"),
  ]);
  const last = sync[0] ? JSON.parse(sync[0].value) as { at: string; season: string } : null;
  return (
    <>
      <div className="headrow"><h1 className="h2">Overview</h1><Link className="btn" href="/admin/posts/new">New weekly update</Link></div>
      <div className="stats">
        {[["Published updates", c.posts], ["Drafts", c.drafts], ["Games", c.results], ["Clubs", c.clubs], ["Players", c.players], ["Subscribers", c.subs], ["Members", c.users]].map(([l, v]) => <div key={l} className="card stat"><b>{v}</b><span className="muted small">{l}</span></div>)}
      </div>
      <p className="muted small">{last ? `Last EuroLeague sync: ${new Date(last.at).toLocaleString("en-US")} (${last.season}).` : "Not synced with the EuroLeague yet."} <Link href="/admin/clubs">Sync now →</Link></p>
      <h2 className="h3" style={{ margin: "28px 0 10px" }}>Updates</h2>
      {posts.length ? (
        <div className="scroll"><table className="table">
          <thead><tr><th>Title</th><th>Round</th><th>Status</th><th>Edited</th></tr></thead>
          <tbody>{posts.map((p) => <tr key={p.id}><td><Link href={`/admin/posts/${p.id}`}>{p.title}</Link></td><td>{p.round}</td><td>{p.published ? <span className="accent">Published</span> : <span className="muted">Draft</span>}</td><td className="muted">{p.updated_at.toLocaleDateString("en-US")}</td></tr>)}</tbody>
        </table></div>
      ) : <p className="muted">No updates yet. <Link href="/admin/posts/new">Write the first one</Link>.</p>}
    </>
  );
}
