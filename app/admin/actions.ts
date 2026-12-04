"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { matchClub } from "@/lib/clubs";
import { one, q, tx } from "@/lib/db";
import { syncEuroLeague, type SyncReport } from "@/lib/euroleague";

export type AdminState = { ok?: boolean; error?: string; message?: string; report?: SyncReport };

const MAX = 10 * 1024 * 1024;
const TYPES = /^(image\/(png|jpeg|gif|webp|svg\+xml)|application\/pdf|text\/(plain|csv)|application\/vnd\.openxmlformats-officedocument\.(wordprocessingml\.document|spreadsheetml\.sheet|presentationml\.presentation)|application\/msword|application\/vnd\.ms-excel)$/;
const clean = (v: FormDataEntryValue | null) => String(v ?? "").trim();

function slugify(s: string) {
  return s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 70) || "post";
}

async function saveFiles(files: File[], postId: number | null, userId: number) {
  const ids: number[] = [];
  for (const f of files) {
    if (!f || typeof f === "string" || !f.size) continue;
    if (f.size > MAX) throw new Error(`${f.name} is larger than 10 MB.`);
    if (!TYPES.test(f.type)) throw new Error(`${f.name}: that file type isn't allowed. Use images, PDF, Word, Excel, PowerPoint, CSV or text.`);
    const buf = Buffer.from(await f.arrayBuffer());
    const r = await one<{ id: number }>("insert into files (post_id, name, mime, size, data, uploaded_by) values ($1,$2,$3,$4,$5,$6) returning id",
      [postId, f.name.slice(0, 200), f.type, f.size, buf, userId]);
    ids.push(r!.id);
  }
  return ids;
}

export async function savePost(_: AdminState, fd: FormData): Promise<AdminState> {
  const me = await requireAdmin();
  const id = Number(fd.get("id")) || null;
  const title = clean(fd.get("title")).slice(0, 160);
  if (!title) return { error: "Give the post a title." };
  const kind = clean(fd.get("kind")) === "update" ? "update" : "report";
  const wantGame = kind === "report" ? Number(fd.get("game_id")) || null : null;
  const round = clean(fd.get("round")).slice(0, 60);
  const summary = clean(fd.get("summary")).slice(0, 400);
  const body = String(fd.get("body") ?? "").slice(0, 100000);
  const published = !!fd.get("published");
  let postId = id;
  try {
    const gameId = wantGame && (await one("select 1 from results where id = $1", [wantGame])) ? wantGame : null;
    if (id) {
      await q(`update posts set title=$1, round=$2, summary=$3, body=$4, published=$5, kind=$7, game_id=$8, updated_at=now(),
               published_at = case when $5 and published_at is null then now() else published_at end where id=$6`,
        [title, round, summary, body, published, id, kind, gameId]);
    } else {
      let slug = slugify(title);
      if (await one("select 1 from posts where slug = $1", [slug])) slug = `${slug}-${Date.now().toString(36)}`;
      const r = await one<{ id: number }>(
        "insert into posts (slug, title, round, summary, body, published, author_id, published_at, kind, game_id) values ($1,$2,$3,$4,$5,$6,$7, case when $6 then now() end, $8, $9) returning id",
        [slug, title, round, summary, body, published, me.id, kind, gameId]);
      postId = r!.id;
    }
    await saveFiles(fd.getAll("files") as File[], postId, me.id);
  } catch (e) {
    return { error: (e as Error).message };
  }
  revalidatePath("/", "layout");
  if (!id) redirect(`/admin/posts/${postId}?saved=1`);
  return { ok: true, message: published ? "Saved and published." : "Saved as a draft." };
}

export async function deletePost(fd: FormData) {
  await requireAdmin();
  await q("delete from posts where id = $1", [Number(fd.get("id"))]);
  revalidatePath("/", "layout");
  redirect("/admin");
}

export async function deleteFile(fd: FormData) {
  await requireAdmin();
  await q("delete from files where id = $1", [Number(fd.get("id"))]);
  revalidatePath("/", "layout");
}

// Results arrive as lines of: Home, Away, home score, away score
export async function addResults(_: AdminState, fd: FormData): Promise<AdminState> {
  await requireAdmin();
  const date = clean(fd.get("date"));
  const round = clean(fd.get("round")).slice(0, 60);
  const stage = ["regular", "playin", "playoffs", "finalfour"].includes(clean(fd.get("stage"))) ? clean(fd.get("stage")) : "regular";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return { error: "Pick the date the games were played." };
  if (!round) return { error: "Give the round a name, for example Round 14." };
  const lines = String(fd.get("lines") ?? "").split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (!lines.length) return { error: "Add at least one game." };
  const clubs = await q<{ code: string; name: string }>("select code, name from clubs");
  const codeFor = (n: string) => clubs.find((c) => c.name.toLowerCase() === n.toLowerCase())?.code ?? (() => { const m = matchClub(n); return m ? clubs.find((c) => c.code === m.elCode)?.code ?? m.elCode : null; })();
  const rows: [string, string, number | null, number | null][] = [];
  for (const [i, l] of lines.entries()) {
    const parts = l.split(/\s*[,;\t]\s*/);
    if (parts.length !== 2 && parts.length !== 4) return { error: `Line ${i + 1} should be "Home, Away" or "Home, Away, 85, 79".` };
    const [h, a, hs, as] = parts;
    if (!h || !a || /^\d+$/.test(h) || /^\d+$/.test(a)) return { error: `Line ${i + 1}: write both team names, then the two scores, like "Real Madrid, Barcelona, 88, 81".` };
    const hn = hs === undefined ? null : Number(hs), an = as === undefined ? null : Number(as);
    if ((hn !== null && !Number.isInteger(hn)) || (an !== null && !Number.isInteger(an))) return { error: `Line ${i + 1}: scores must be whole numbers.` };
    rows.push([h, a, hn, an]);
  }
  await tx(async (run) => {
    for (const [h, a, hs, as] of rows) {
      await run("insert into results (played_on, round, stage, home_name, away_name, home_code, away_code, home_score, away_score) values ($1,$2,$3,$4,$5,$6,$7,$8,$9)",
        [date, round, stage, h, a, codeFor(h), codeFor(a), hs, as]);
    }
  });
  revalidatePath("/", "layout");
  return { ok: true, message: `Added ${rows.length} ${rows.length === 1 ? "game" : "games"} to ${round}.` };
}

export async function deleteResult(fd: FormData) {
  await requireAdmin();
  await q("delete from results where id = $1", [Number(fd.get("id"))]);
  revalidatePath("/", "layout");
}

export async function runSync(_: AdminState, fd: FormData): Promise<AdminState> {
  await requireAdmin();
  const season = clean(fd.get("season")).toUpperCase();
  if (!/^E\d{4}$/.test(season)) return { error: "Season codes look like E2026 (for the 2026–27 season)." };
  const report = await syncEuroLeague(season, { clubs: !!fd.get("clubs"), rosters: !!fd.get("rosters"), results: !!fd.get("results") });
  revalidatePath("/", "layout");
  return { ok: !report.problems.length, report, message: `Synced ${report.clubs} clubs, ${report.players} players and ${report.results} games.` };
}

export async function saveClub(_: AdminState, fd: FormData): Promise<AdminState> {
  const me = await requireAdmin();
  const code = clean(fd.get("code"));
  if (!code) return { error: "Missing club code." };
  try {
    const [logo] = await saveFiles([fd.get("logo") as File], null, me.id);
    await q("update clubs set name=$1, city=$2, country=$3, arena=$4, logo_file_id = coalesce($5, logo_file_id) where code=$6",
      [clean(fd.get("name")), clean(fd.get("city")), clean(fd.get("country")), clean(fd.get("arena")), logo ?? null, code]);
    const lines = String(fd.get("roster") ?? "").split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (fd.get("replaceRoster")) {
      await tx(async (run) => {
        await run("delete from players where club_code = $1", [code]);
        for (const l of lines) {
          const [number = "", name = "", position = "", nationality = "", height = ""] = l.split(/\s*[,;\t]\s*/);
          if (name) await run("insert into players (club_code, name, number, position, nationality, height) values ($1,$2,$3,$4,$5,$6)", [code, name, number, position, nationality, height]);
        }
      });
    }
  } catch (e) {
    return { error: (e as Error).message };
  }
  revalidatePath("/", "layout");
  return { ok: true, message: "Club saved." };
}

export async function addClub(_: AdminState, fd: FormData): Promise<AdminState> {
  await requireAdmin();
  const code = clean(fd.get("code")).toUpperCase().slice(0, 8);
  const name = clean(fd.get("name"));
  if (!code || !name) return { error: "Give the club a code and a name." };
  const cat = matchClub(name);
  await q("insert into clubs (code, name, catalog_slug) values ($1,$2,$3) on conflict (code) do nothing", [code, name, cat?.slug ?? null]);
  revalidatePath("/", "layout");
  redirect(`/admin/clubs/${code}`);
}
