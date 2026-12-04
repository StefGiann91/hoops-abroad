"use client";
import { useActionState, useRef, useState } from "react";
import { addClub, addResults, runSync, saveClub, savePost, type AdminState } from "./actions";

function Msg({ s }: { s: AdminState }) {
  return <>{s.error && <p className="errmsg" role="alert">{s.error}</p>}{s.message && !s.error && <p className={s.ok ? "okmsg" : "notice"} role="status">{s.message}</p>}</>;
}

export type GameOption = { id: number; label: string; title: string; round: string };
type P = { id?: number; title?: string; kind?: string; game_id?: number | null; round?: string; summary?: string; body?: string; published?: boolean };
export function PostForm({ post, saved, games = [] }: { post?: P; saved?: boolean; games?: GameOption[] }) {
  const [s, action, pending] = useActionState<AdminState, FormData>(savePost, saved ? { ok: true, message: "Saved." } : {});
  const [kind, setKind] = useState(post?.kind === "update" ? "update" : "report");
  const [gameId, setGameId] = useState(post?.game_id ? String(post.game_id) : "");
  const title = useRef<HTMLInputElement>(null), round = useRef<HTMLInputElement>(null);
  const report = kind === "report";
  // Picking a game fills in the title and round, unless you have already typed your own.
  const pick = (id: string) => {
    const before = games.find((g) => String(g.id) === gameId), g = games.find((x) => String(x.id) === id);
    setGameId(id);
    if (!g) return;
    if (title.current && (!title.current.value.trim() || title.current.value === before?.title)) title.current.value = g.title;
    if (round.current && (!round.current.value.trim() || round.current.value === before?.round)) round.current.value = g.round;
  };
  return (
    <form action={action} className="card formcard">
      {post?.id && <input type="hidden" name="id" value={post.id} />}
      <fieldset className="kinds">
        <legend>What are you writing?</legend>
        <label className={report ? "on" : undefined}><input type="radio" name="kind" value="report" checked={report} onChange={() => setKind("report")} /><span><b>Game report</b><small>One game: what happened and who decided it.</small></span></label>
        <label className={report ? undefined : "on"}><input type="radio" name="kind" value="update" checked={!report} onChange={() => setKind("update")} /><span><b>Weekly update</b><small>A round-up of the whole week.</small></span></label>
      </fieldset>
      {report && (
        <div className="field"><label htmlFor="game_id">Which game?</label>
          <select id="game_id" name="game_id" value={gameId} onChange={(e) => pick(e.target.value)}>
            <option value="">No specific game</option>
            {games.map((g) => <option key={g.id} value={g.id}>{g.label}</option>)}
          </select>
          <small>The report shows this game&apos;s final score and both crests at the top, and the game&apos;s score card links to the report.</small></div>
      )}
      <div className="row2">
        <div className="field"><label htmlFor="title">Title</label><input id="title" name="title" ref={title} defaultValue={post?.title} required maxLength={160} /></div>
        <div className="field"><label htmlFor="round">Round or week</label><input id="round" name="round" ref={round} defaultValue={post?.round} placeholder="Round 14" maxLength={60} /></div>
      </div>
      <div className="field"><label htmlFor="summary">Short summary</label><input id="summary" name="summary" defaultValue={post?.summary} maxLength={400} /><small>One or two sentences, shown on cards and in link previews.</small></div>
      <div className="field"><label htmlFor="body">{report ? "Report" : "Write-up"}</label><textarea id="body" name="body" defaultValue={post?.body} rows={18} />
        <small>Blank line between paragraphs. &quot;## &quot; for a heading, &quot;- &quot; for a list, &quot;&gt; &quot; for a quote, **bold**, [link text](https://…).</small></div>
      <div className="field"><label htmlFor="files">Photos and files</label><input id="files" name="files" type="file" multiple accept="image/*,.pdf,.csv,.txt,.doc,.docx,.xls,.xlsx,.ppt,.pptx" /><small>The first photo becomes the cover picture. Images, PDF, Word, Excel, PowerPoint, CSV or text, up to 10 MB each. Only use photos you have the right to publish.</small></div>
      <label className="check"><input type="checkbox" name="published" defaultChecked={post?.published} /> Published (visible on the site)</label>
      <Msg s={s} />
      <div className="actions"><button className="btn" disabled={pending}>{pending ? "Saving…" : "Save"}</button></div>
    </form>
  );
}

export function ResultsForm({ today }: { today: string }) {
  const [s, action, pending] = useActionState<AdminState, FormData>(addResults, {});
  return (
    <form action={action} className="card formcard">
      <div className="row2">
        <div className="field"><label htmlFor="round">Round</label><input id="round" name="round" placeholder="Round 14" required /></div>
        <div className="field"><label htmlFor="date">Date played</label><input id="date" name="date" type="date" defaultValue={today} required /></div>
      </div>
      <div className="field"><label htmlFor="stage">Stage</label>
        <select id="stage" name="stage" defaultValue="regular"><option value="regular">Regular season</option><option value="playin">Play-in</option><option value="playoffs">Playoffs</option><option value="finalfour">Final Four</option></select>
        <small>Only regular-season games count toward the standings.</small></div>
      <div className="field"><label htmlFor="lines">Games, one per line</label>
        <textarea id="lines" name="lines" rows={8} placeholder={"Real Madrid, Barcelona, 88, 81\nOlympiacos, Panathinaikos, 79, 84\nFenerbahce, Anadolu Efes"} required />
        <small>Home team, away team, home score, away score. Leave scores off for upcoming games. You can paste rows from a spreadsheet.</small></div>
      <Msg s={s} />
      <button className="btn" disabled={pending}>{pending ? "Adding…" : "Add games"}</button>
    </form>
  );
}

export function SyncForm({ season }: { season: string }) {
  const [s, action, pending] = useActionState<AdminState, FormData>(runSync, {});
  return (
    <form action={action} className="card formcard">
      <h2 className="h3">Sync from the EuroLeague</h2>
      <p className="muted small">Pulls every club with its crest, its current roster and the season&apos;s games from EuroLeague&apos;s public data. Running it again updates what&apos;s here; your manual edits to rosters are replaced.</p>
      <div className="field"><label htmlFor="season">Season code</label><input id="season" name="season" defaultValue={season} style={{ maxWidth: 200 }} /><small>E2026 is the 2026–27 season.</small></div>
      <label className="check"><input type="checkbox" name="clubs" defaultChecked /> Clubs and crests</label>
      <label className="check"><input type="checkbox" name="rosters" defaultChecked /> Rosters</label>
      <label className="check"><input type="checkbox" name="results" defaultChecked /> Games and results</label>
      <Msg s={s} />
      {s.report && s.report.problems.length > 0 && <pre className="report">{s.report.problems.join("\n")}</pre>}
      <button className="btn" disabled={pending}>{pending ? "Syncing… this can take a minute" : "Sync now"}</button>
    </form>
  );
}

export function AddClubForm() {
  const [s, action, pending] = useActionState<AdminState, FormData>(addClub, {});
  return (
    <form action={action} className="card formcard">
      <h2 className="h3">Add a club by hand</h2>
      <div className="row2">
        <div className="field"><label htmlFor="code">Code</label><input id="code" name="code" placeholder="MAD" maxLength={8} required /></div>
        <div className="field"><label htmlFor="cname">Name</label><input id="cname" name="name" placeholder="Real Madrid" required /></div>
      </div>
      <Msg s={s} />
      <button className="btn ghost" disabled={pending}>Add club</button>
    </form>
  );
}

type C = { code: string; name: string; city: string; country: string; arena: string };
export function ClubForm({ club, roster }: { club: C; roster: string }) {
  const [s, action, pending] = useActionState<AdminState, FormData>(saveClub, {});
  return (
    <form action={action} className="card formcard">
      <input type="hidden" name="code" value={club.code} />
      <div className="row2">
        <div className="field"><label htmlFor="name">Name</label><input id="name" name="name" defaultValue={club.name} required /></div>
        <div className="field"><label htmlFor="arena">Arena</label><input id="arena" name="arena" defaultValue={club.arena} /></div>
        <div className="field"><label htmlFor="city">City</label><input id="city" name="city" defaultValue={club.city} /></div>
        <div className="field"><label htmlFor="country">Country</label><input id="country" name="country" defaultValue={club.country} /></div>
      </div>
      <div className="field"><label htmlFor="logo">Upload a logo</label><input id="logo" name="logo" type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" /><small>Replaces the crest from the EuroLeague sync on this site.</small></div>
      <div className="field"><label htmlFor="roster">Roster, one player per line</label>
        <textarea id="roster" name="roster" rows={12} defaultValue={roster} placeholder={"7, Luka Doncic, Guard, Slovenia, 201 cm"} />
        <small>Number, name, position, nationality, height.</small></div>
      <label className="check"><input type="checkbox" name="replaceRoster" /> Replace the roster with the list above</label>
      <Msg s={s} />
      <button className="btn" disabled={pending}>{pending ? "Saving…" : "Save club"}</button>
    </form>
  );
}
