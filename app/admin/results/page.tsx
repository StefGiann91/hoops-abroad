import Link from "next/link";
import { ResultsForm } from "../Forms";
import { deleteResult } from "../actions";
import { q } from "@/lib/db";

export default async function AdminResults() {
  const rows = await q<{ id: number; played_on: string; round: string; stage: string; home_name: string; away_name: string; home_score: number | null; away_score: number | null; post_id: number | null }>(
    "select id, to_char(played_on, 'YYYY-MM-DD') as played_on, round, stage, home_name, away_name, home_score, away_score, (select p.id from posts p where p.game_id = results.id order by p.id limit 1) as post_id from results order by (home_score is null), case when home_score is null then played_on end, played_on desc, id desc limit 80");
  const d = new Date();
  const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  return (
    <>
      <h1 className="h2" style={{ marginBottom: 20 }}>Results</h1>
      <ResultsForm today={today} />
      <h2 className="h3" style={{ margin: "28px 0 10px" }}>Latest games</h2>
      <p className="muted small" style={{ marginTop: -4 }}>Finished games first, newest at the top, then the games coming up.</p>
      {rows.length ? (
        <div className="scroll"><table className="table">
          <thead><tr><th>Date</th><th>Round</th><th>Home</th><th className="n">Score</th><th>Away</th><th>Report</th><th /></tr></thead>
          <tbody>{rows.map((r) => (
            <tr key={r.id}><td className="muted">{r.played_on}</td><td>{r.round}</td><td>{r.home_name}</td><td className="n">{r.home_score ?? "–"} : {r.away_score ?? "–"}</td><td>{r.away_name}</td>
              <td>{r.post_id ? <Link href={`/admin/posts/${r.post_id}`}>Edit report</Link> : r.home_score != null ? <Link href={`/admin/posts/new?game=${r.id}`}>Write report</Link> : null}</td>
              <td><form action={deleteResult}><input type="hidden" name="id" value={r.id} /><button className="btn danger small" aria-label={`Delete ${r.home_name} against ${r.away_name}`}>Delete</button></form></td></tr>
          ))}</tbody>
        </table></div>
      ) : <p className="muted">No games yet.</p>}
    </>
  );
}
