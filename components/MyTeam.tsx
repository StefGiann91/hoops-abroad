"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Result } from "@/lib/league";
import LocalTime from "./LocalTime";
import { readTeam, saveTeam, type SavedTeam } from "./TeamHighlight";

export type TeamLite = { key: string; code: string | null; name: string; place: string; crest: string | null; color: string; short: string };
type Glance = { last: Result | null; next: Result | null };
type Rank = { rank: number; won: number; lost: number };

function Crest({ t, size }: { t: TeamLite; size: number }) {
  // eslint-disable-next-line @next/next/no-img-element
  return t.crest ? <img src={t.crest} alt="" width={size} height={size} className="crest" style={{ ["--cp" as string]: `${Math.max(2, Math.round(size * 0.12))}px` }} /> : <span className="crest badge" style={{ width: size, height: size, borderColor: t.color, fontSize: size * 0.3 }}>{t.short}</span>;
}

export default function MyTeam({ teams, glances, ranks }: { teams: TeamLite[]; glances: Record<string, Glance>; ranks: Record<string, Rank> }) {
  const [saved, setSaved] = useState<SavedTeam | null>(null);
  const [ready, setReady] = useState(false);
  const [picking, setPicking] = useState(false);
  useEffect(() => { setSaved(readTeam()); setReady(true); }, []);

  const team = saved ? teams.find((t) => t.key === saved.key) : undefined;
  const pick = (t: TeamLite) => { const s = { key: t.key, code: t.code, color: t.color }; saveTeam(s); setSaved(s); setPicking(false); };
  const nameOf = (code: string | null, fallback: string) => teams.find((t) => t.code === code)?.name ?? fallback;

  if (!ready) return <div className="myteam card skeleton" aria-hidden="true" />;

  if (!team || picking) {
    return (
      <div className="myteam card">
        <div className="mthead">
          <div><h2 className="h2">Pick your team</h2><p className="muted">We&apos;ll keep its scores, next game and place in the table right here. You can change it any time.</p></div>
          {team && <button type="button" className="btn ghost small" onClick={() => setPicking(false)}>Cancel</button>}
        </div>
        <div className="picker">
          {teams.map((t) => (
            <button type="button" key={t.key} className="pick" onClick={() => pick(t)} style={{ ["--club" as string]: t.color }} aria-pressed={t.key === team?.key}>
              <Crest t={t} size={44} /><span>{t.name}</span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  const g = team.code ? glances[team.code] : undefined;
  const r = team.code ? ranks[team.code] : undefined;
  const last = g?.last, next = g?.next;
  const lastLine = last && (() => {
    const home = last.home_code === team.code;
    const us = home ? last.home_score! : last.away_score!, them = home ? last.away_score! : last.home_score!;
    const opp = home ? nameOf(last.away_code, last.away_name) : nameOf(last.home_code, last.home_name);
    return <><b className={us > them ? "win" : "loss"}>{us > them ? "W" : "L"} {us}–{them}</b> {home ? "vs" : "at"} {opp}<small>{last.round}</small></>;
  })();
  const nextLine = next && (() => {
    const home = next.home_code === team.code;
    const opp = home ? nameOf(next.away_code, next.away_name) : nameOf(next.home_code, next.home_name);
    return <><b>{home ? "vs" : "at"} {opp}</b><small>{next.tip_at ? <LocalTime iso={next.tip_at} /> : next.played_on} · {next.round}</small></>;
  })();

  return (
    <div className="myteam card mine" style={{ ["--club" as string]: team.color }}>
      <div className="mtteam">
        <Crest t={team} size={72} />
        <div>
          <span className="kicker">My team</span>
          <h2 className="h2">{team.name}</h2>
          <p className="muted small">{team.place}</p>
        </div>
      </div>
      <div className="mtstats">
        <div><span>Place</span><b>{r ? ordinal(r.rank) : "–"}</b><small>{r ? `${r.won}–${r.lost}` : "No games yet"}</small></div>
        <div><span>Last game</span>{lastLine ?? <small>No result yet</small>}</div>
        <div><span>Next game</span>{nextLine ?? <small>No game scheduled</small>}</div>
      </div>
      <div className="mtactions">
        <Link className="btn small" href={`/clubs/${team.key}`}>Team page</Link>
        <button type="button" className="btn ghost small" onClick={() => setPicking(true)}>Change team</button>
      </div>
    </div>
  );
}

function ordinal(n: number) {
  const s = ["th", "st", "nd", "rd"], v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}
