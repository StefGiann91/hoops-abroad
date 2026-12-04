import Link from "next/link";
import { notFound } from "next/navigation";
import { PostForm } from "../../Forms";
import { deleteFile, deletePost } from "../../actions";
import { gameOptions } from "../../games";
import { one, q } from "@/lib/db";

export default async function EditPost({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> }) {
  const id = Number((await params).id);
  const post = Number.isInteger(id) ? await one<{ id: number; slug: string; title: string; kind: string; game_id: number | null; round: string; summary: string; body: string; published: boolean }>("select * from posts where id = $1", [id]) : undefined;
  if (!post) notFound();
  const [files, games] = await Promise.all([q<{ id: number; name: string; size: number }>("select id, name, size from files where post_id = $1 order by id", [id]), gameOptions(post.game_id)]);
  return (
    <>
      <div className="headrow"><h1 className="h2">{post.kind === "report" ? "Edit game report" : "Edit weekly update"}</h1>{post.published && <Link className="more" href={`/blog/${post.slug}`}>View on site →</Link>}</div>
      <PostForm post={post} games={games} saved={!!(await searchParams).saved} />
      {files.length > 0 && (
        <div className="card formcard" style={{ marginTop: 16 }}>
          <h2 className="h3">Photos and files</h2>
          {files.map((f) => (
            <form key={f.id} action={deleteFile} className="actions" style={{ justifyContent: "space-between", borderBottom: "1px solid var(--line)", padding: "8px 0" }}>
              <a href={`/files/${f.id}`}>{f.name}</a><input type="hidden" name="id" value={f.id} /><button className="btn danger small">Remove</button>
            </form>
          ))}
        </div>
      )}
      <form action={deletePost} style={{ marginTop: 24 }}><input type="hidden" name="id" value={post.id} /><button className="btn danger">Delete this post</button></form>
    </>
  );
}
