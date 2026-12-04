import Link from "next/link";
import type { ClubView, Post, Result } from "@/lib/league";
import { crestFor, readingMinutes } from "@/lib/league";
import Crest from "./Crest";

export const KIND_LABEL = { report: "Game report", update: "Weekly update" } as const;

export const postDate = (p: Pick<Post, "published_at" | "created_at">) =>
  new Date(p.published_at ?? p.created_at).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

// A blog card. Game reports carry the game's score line with both crests.
export default function PostCard({ post: p, game, clubs, lead = false }: { post: Post; game?: Result; clubs: ClubView[]; lead?: boolean }) {
  const sides = game ? [
    { n: game.home_name, c: game.home_code, s: game.home_score, o: game.away_score },
    { n: game.away_name, c: game.away_code, s: game.away_score, o: game.home_score },
  ] : [];
  return (
    <Link href={`/blog/${p.slug}`} className={`card post${lead ? " lead" : ""}${p.cover ? " hascover" : ""}`}>
      {p.cover != null && (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="cover" src={`/files/${p.cover}`} alt="" loading="lazy" />
      )}
      <span className="pbody">
        <span className="kicker">{[KIND_LABEL[p.kind] ?? "Post", p.round].filter(Boolean).join(" · ")}</span>
        {game && (
          <span className="pscore">
            {sides.map((s) => {
              const club = crestFor(clubs, s.c, s.n);
              const lost = s.s != null && s.o != null && s.s < s.o;
              return (
                <span key={s.n} className={lost ? "lost" : undefined}>
                  <Crest src={club?.crest} club={club?.catalog} name={s.n} size={26} />
                  <i>{club?.name ?? s.n}</i>
                  {s.s != null && <b>{s.s}</b>}
                </span>
              );
            })}
          </span>
        )}
        <b className="ptitle">{p.title}</b>
        {p.summary && <span className="muted">{p.summary}</span>}
        <span className="muted small pmeta">{[postDate(p), p.author ? `By ${p.author}` : "", `${readingMinutes(p.body)} min read`].filter(Boolean).join(" · ")}</span>
      </span>
    </Link>
  );
}
