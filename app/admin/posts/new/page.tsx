import { PostForm } from "../../Forms";
import { gameOptions } from "../../games";

export default async function NewPost({ searchParams }: { searchParams: Promise<{ kind?: string; game?: string }> }) {
  const sp = await searchParams;
  const games = await gameOptions();
  const game = games.find((g) => String(g.id) === sp.game);
  const kind = sp.kind === "update" ? "update" : "report";
  return (
    <>
      <h1 className="h2" style={{ marginBottom: 20 }}>{kind === "update" ? "New weekly update" : "New game report"}</h1>
      <PostForm key={`${kind}-${game?.id ?? ""}`} games={games} post={{ kind, game_id: game?.id, title: game?.title, round: game?.round }} />
    </>
  );
}
