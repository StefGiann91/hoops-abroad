"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import LocalTime from "./LocalTime";
import { useLiveGames } from "./live";
import { readTeam } from "./TeamHighlight";

// A whole arena, seen from straight above, with an LED glass floor like the ones in the newest
// European arenas.
//  · Every 5 seconds the building switches to another club: its colours flood the stands, keys
//    and the light under the glass, its name glides along the LED ribbon boards, and its crest
//    lights up at centre court.
//  · While games are on, it shows those games instead: the stands split into both clubs'
//    colours, both crests on the floor and the live score on the card.
//  · The crowd is alive: a wave of light runs round the bowl, phone lights twinkle and
//    spotlights drift across the floor.
// Swipe, the arrow keys or the dots change club. Nothing moves for reduced-motion visitors.
//
// Built for smoothness: the drawing is split into stacked layers. The arena itself is drawn once
// and only repaints while its colours change; everything that moves all the time (names, wave,
// lights, crests, spotlights) is its own layer that only ever changes position or opacity, which
// the browser animates on the graphics card without redrawing anything.
// Scale: 100 units = 1 metre (court is 28 m × 15 m), with a 1.4 m LED apron around it.

export type FloorTeam = {
  key: string; code: string | null; name: string; crest: string | null; c1: string; c2: string;
  rank?: number; won?: number; lost?: number; form?: string[];
  next: { id: number; home: boolean; opp: string; oppKey: string | null; tip: string | null } | null;
};

const EVERY_MS = 5000;
const CX = 1400, CY = 750;
// The drawing area, in court units. Layers are placed over it with percentages.
const VB = { x: -1120, y: -1020, w: 5040, h: 3540 };
const VIEW = `${VB.x} ${VB.y} ${VB.w} ${VB.h}`;
const pct = (n: number) => `${Math.round(n * 1e5) / 1e3}%`;
const box = (x: number, y: number, w: number, h: number): CSSProperties =>
  ({ left: pct((x - VB.x) / VB.w), top: pct((y - VB.y) / VB.h), width: pct(w / VB.w), height: pct(h / VB.h) });

// Phone lights and camera flashes in the stands: fixed pseudo-random spots in the bowl.
const SPARKS = (() => {
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const out: { x: number; y: number }[] = [];
  while (out.length < 140) {
    const x = -900 + rnd() * 4600, y = -800 + rnd() * 3100;
    const inCourt = x > -170 && x < 2970 && y > -170 && y < 1670;
    const nx = (x - CX) / 2300, ny = (y - CY) / 1560;
    if (inCourt || nx * nx + ny * ny > 1.02) continue;
    out.push({ x: Math.round(x), y: Math.round(y) });
  }
  return out;
})();

// How far the name travels each side of the middle of its board, and how big it is drawn:
// long names move less (and very long ones shrink) so every letter stays on the straight.
function nameFit(name: string) {
  const size = Math.min(230, 3000 / (name.length * 0.73));
  const width = name.length * size * 0.73;
  return { size: Math.round(size), travel: Math.round(Math.max(120, Math.min(700, (3050 - width) / 2))) };
}

function HalfPaint({ flip }: { flip?: boolean }) {
  return (
    <g transform={flip ? "translate(2800 0) scale(-1 1)" : undefined}>
      <path className={flip ? "paint3 away" : "paint3"} d="M0 90 H299 A675 675 0 0 1 299 1410 H0 Z" />
      <rect className={flip ? "paintkey away" : "paintkey"} x="0" y="505" width="580" height="490" />
    </g>
  );
}

function Lines() {
  const half = (flip: boolean) => (
    <g transform={flip ? "translate(2800 0) scale(-1 1)" : undefined}>
      <rect x="0" y="505" width="580" height="490" />
      <circle cx="580" cy="750" r="180" />
      <path d="M0 90 H299 A675 675 0 0 1 299 1410 H0" />
      <path className="thin" d="M157.5 625 A125 125 0 0 1 157.5 875" />
      <line className="board" x1="120" y1="660" x2="120" y2="840" />
      <circle className="hoop" cx="157.5" cy="750" r="23" />
    </g>
  );
  return (
    <>
      {half(false)}{half(true)}
      <rect x="0" y="0" width="2800" height="1500" />
      <line x1={CX} y1="0" x2={CX} y2="1500" />
      <circle cx={CX} cy={CY} r="180" />
    </>
  );
}

type Scene =
  | { kind: "team"; key: string; a: FloorTeam }
  | { kind: "live"; key: string; a: FloorTeam; b: FloorTeam; score: [number, number]; label: string };

// The club name on the two LED ribbon boards: left to right along the top, right to left along
// the bottom, so it reads as one name circling the building.
function Names({ scene, out }: { scene: Scene; out?: boolean }) {
  const top = scene.a.name.toUpperCase(), bottom = (scene.kind === "live" ? scene.b : scene.a).name.toUpperCase();
  return (
    <div className={out ? "names out" : "names"} aria-hidden="true">
      {[{ n: top, y: -840, dir: 1 }, { n: bottom, y: 2040, dir: -1 }].map(({ n, y, dir }) => {
        const f = nameFit(n);
        return (
          <div key={dir} className="board" style={box(-420, y, 3640, 300)}>
            <span className="run" style={{ ["--travel" as string]: f.travel * dir, ["--size" as string]: f.size }}>{n}</span>
          </div>
        );
      })}
    </div>
  );
}

export default function GlassCourt({ teams }: { teams: FloorTeam[] }) {
  const live = useLiveGames();
  const [i, setI] = useState(() => Math.max(0, teams.findIndex((t) => t.key === "panathinaikos")));
  const [paused, setPaused] = useState(false);
  const glow = useRef<HTMLDivElement>(null);
  const touch = useRef<number | null>(null);

  // Games on right now, matched to their two clubs (home first).
  const liveScenes = useMemo<Scene[]>(() => live.flatMap((g) => {
    const a = teams.find((t) => t.next?.id === g.id && t.next.home), b = teams.find((t) => t.next?.id === g.id && !t.next.home);
    return a && b ? [{ kind: "live" as const, key: `g${g.id}`, a, b, score: [g.home ?? 0, g.away ?? 0] as [number, number], label: g.label }] : [];
  }), [live, teams]);
  const scenes: Scene[] = liveScenes.length ? liveScenes : teams.map((t) => ({ kind: "team", key: t.key, a: t }));
  const count = scenes.length;
  const at = count ? i % count : 0;
  const s = scenes[at];

  // Start on the visitor's own team if they picked one.
  useEffect(() => {
    const mine = readTeam();
    const n = mine ? teams.findIndex((t) => t.key === mine.key) : -1;
    if (n >= 0) setI(n);
  }, [teams]);

  useEffect(() => {
    if (count < 2 || paused) return;
    const id = setInterval(() => { if (!document.hidden) setI((n) => n + 1); }, EVERY_MS);
    return () => clearInterval(id);
  }, [count, paused]);

  // At each change the outgoing name fades away while the new one arrives, and the light
  // around the building swells for a moment.
  const [gone, setGone] = useState<Scene | null>(null);
  const shown = useRef<Scene | undefined>(undefined);
  useEffect(() => {
    const before = shown.current;
    shown.current = s;
    if (!before || !s || before.key === s.key) return;
    setGone(before);
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      glow.current?.animate([{ opacity: 0.2 }, { opacity: 0.42, offset: 0.3 }, { opacity: 0.2 }], { duration: 1800, easing: "ease-in-out" });
    }
    const id = setTimeout(() => setGone(null), 700);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s?.key]);

  if (!s) return null;
  const go = (d: number) => setI((((at + d) % count) + count) % count);
  const a = s.a, b = s.kind === "live" ? s.b : null;
  const vars = { ["--c1" as string]: a.c1, ["--c2" as string]: a.c2, ["--c3" as string]: b ? b.c1 : a.c1 };

  return (
    <div className={`arena${b ? " versus" : ""}`} style={vars}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => { touch.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => { const x0 = touch.current; touch.current = null; if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1); }}
      onKeyDown={(e) => { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); }}
      tabIndex={0} aria-roledescription="carousel" aria-label="EuroLeague arena. Use the arrow keys to change club.">
      <div className="stage" role="img" aria-label={b ? `${a.name} against ${b.name}, live` : `Arena in ${a.name} colours`}>
        {/* the club's colour spilling out of the building onto the page */}
        <div className="aglow" ref={glow} />

        {/* the building: roof ring, upper tier, walkway, lower tier, ribbon boards */}
        <svg className="layer bowl" viewBox={VIEW} aria-hidden="true">
          <defs>
            <pattern id="ar-seats" width="36" height="30" patternUnits="userSpaceOnUse">
              <rect x="4" y="8" width="26" height="12" rx="4" fill="#000" fillOpacity=".22" />
            </pattern>
            <clipPath id="ar-bowl"><rect x="-980" y="-880" width="4760" height="3260" rx="900" /></clipPath>
            <clipPath id="ar-right"><rect x={CX} y="-1020" width="2520" height="3540" /></clipPath>
          </defs>
          <rect x="-1080" y="-980" width="4960" height="3460" rx="1000" className="roof" />
          <g clipPath="url(#ar-bowl)">
            <rect x="-980" y="-880" width="4760" height="3260" rx="900" className="tier upper" />
            <rect x="-560" y="-500" width="3920" height="2500" rx="560" className="walk" />
            <rect x="-520" y="-460" width="3840" height="2420" rx="520" className="tier lower" />
            {/* in live mode the away end of the building takes the away club's colours */}
            {b && (
              <g clipPath="url(#ar-right)">
                <rect x="-980" y="-880" width="4760" height="3260" rx="900" className="tier upper away" />
                <rect x="-560" y="-500" width="3920" height="2500" rx="560" className="walk" />
                <rect x="-520" y="-460" width="3840" height="2420" rx="520" className="tier lower away" />
              </g>
            )}
            <rect x="-980" y="-880" width="4760" height="3260" fill="url(#ar-seats)" />
            <g className="aisles">
              {Array.from({ length: 48 }, (_, n) => { const t = (n * Math.PI * 2) / 48; return <line key={n} x1={CX} y1={CY} x2={Math.round(CX + Math.cos(t) * 4000)} y2={Math.round(CY + Math.sin(t) * 4000)} />; })}
            </g>
            <rect x="-790" y="-690" width="4380" height="2880" rx="720" className="ribbon edge" />
            <rect x="-790" y="-690" width="4380" height="2880" rx="720" className="ribbon" />
          </g>
        </svg>

        {/* a wave of light running round the bowl */}
        <div className="waveclip" style={box(-980, -880, 4760, 3260)}><div className="wave" /></div>

        {/* phone lights in the crowd, in four groups that twinkle out of step */}
        {[0, 1, 2, 3].map((k) => (
          <svg key={k} className={`layer sparks k${k}`} viewBox={VIEW} aria-hidden="true">
            {SPARKS.filter((_, n) => n % 4 === k).map((p, n) => <circle key={n} cx={p.x} cy={p.y} r={n % 4 ? 7 : 11} />)}
          </svg>
        ))}

        {/* the ring of roof lights: two sets that glow in turn */}
        {["a", "b"].map((k) => (
          <svg key={k} className={`layer lights ${k}`} viewBox={VIEW} aria-hidden="true">
            <rect x="-1030" y="-930" width="4860" height="3360" rx="950" className="halo" />
            <rect x="-1030" y="-930" width="4860" height="3360" rx="950" />
          </svg>
        ))}

        {/* the glass floor */}
        <svg className="layer court" viewBox={VIEW} aria-hidden="true">
          <defs>
            <linearGradient id="ar-glass" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#0b1428" />
              <stop offset="1" stopColor="#050912" />
            </linearGradient>
            <radialGradient id="ar-under" cx="50%" cy="50%" r="60%">
              <stop offset="0" className="st1" stopOpacity=".85" />
              <stop offset="1" className="st1" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="ar-under2" cx="50%" cy="50%" r="60%">
              <stop offset="0" className="st3" stopOpacity=".85" />
              <stop offset="1" className="st3" stopOpacity="0" />
            </radialGradient>
            <pattern id="ar-led" width="24" height="24" patternUnits="userSpaceOnUse">
              <circle cx="12" cy="12" r="2.2" fill="#cfe0ff" fillOpacity=".06" />
            </pattern>
            <pattern id="ar-tiles" width="100" height="100" patternUnits="userSpaceOnUse">
              <path d="M100 0H0V100" fill="none" stroke="#9fc0ff" strokeOpacity=".08" strokeWidth="3" />
            </pattern>
            <clipPath id="ar-apron"><rect x="-140" y="-140" width="3080" height="1780" rx="40" /></clipPath>
          </defs>
          <g clipPath="url(#ar-apron)">
            <rect x="-140" y="-140" width="3080" height="1780" className="apron" />
            {b && <rect x={CX} y="-140" width="1540" height="1780" className="apron away" />}
            <rect x="-140" y="-140" width="3080" height="1780" fill="url(#ar-led)" />
            <rect width="2800" height="1500" fill="url(#ar-glass)" />
            <rect width="2800" height="1500" fill="url(#ar-tiles)" />
            {b
              ? <><ellipse cx="700" cy={CY} rx="900" ry="700" fill="url(#ar-under)" /><ellipse cx="2100" cy={CY} rx="900" ry="700" fill="url(#ar-under2)" /></>
              : <ellipse cx={CX} cy={CY} rx="1150" ry="720" fill="url(#ar-under)" />}
            <HalfPaint />
            <HalfPaint flip />
            <circle className="paintmid" cx={CX} cy={CY} r="180" />
            {/* the lines are drawn twice, wide and faint under thin and bright, for a soft glow */}
            <g className="lines soft"><Lines /></g>
            <g className="lines"><Lines /></g>
          </g>
        </svg>

        {/* light on the floor: the crest projected huge, drifting spotlights, a sweep at each change */}
        <div className="floor" style={box(0, 0, 2800, 1500)} aria-hidden="true">
          {(b ? [a, b] : teams).map((x, n) => x.crest ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={x.key} src={x.crest} alt="" className={`projection${b || x.key === a.key ? " on" : ""}${b ? (n ? " right" : " left") : ""}`} />
          ) : null)}
          <div className="spot s1" />
          <div className="spot s2" />
          <div className="wipe" key={`w-${s.key}`} />
        </div>

        {/* centre-court crests; in club mode every crest is stacked so changes cross-fade */}
        {b ? (
          <>
            {[{ t: a, x: 1060, away: false }, { t: b, x: 1740, away: true }].map(({ t, x, away }) => (
              <div key={t.key} className={`centre small${away ? " away" : ""}`} style={{ left: pct((x - VB.x) / VB.w) }}>
                <div className="disc" />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {t.crest && <img src={t.crest} alt="" className="crestimg on" />}
              </div>
            ))}
          </>
        ) : (
          <div className="centre">
            <div className="disc" />
            {teams.map((x) => x.crest ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={x.key} src={x.crest} alt="" className={x.key === a.key ? "crestimg on" : "crestimg"} />
            ) : null)}
          </div>
        )}

        {gone && gone.key !== s.key && <Names key={`n-${gone.key}`} scene={gone} out />}
        <Names key={`n-${s.key}`} scene={s} />
      </div>

      {/* the info card: real numbers for the club on the floor, or the live score */}
      <div className="floorcard" aria-live="polite">
        <div className="fcin" key={`c-${s.key}`}>
          {s.kind === "live" ? (
            <>
              <span className="livetag"><i />Live now<em>{s.label}</em></span>
              <div className="fcscore">
                <Link href={`/clubs/${a.key}`}>{a.name}</Link><b>{s.score[0]}</b>
                <Link href={`/clubs/${s.b.key}`}>{s.b.name}</Link><b>{s.score[1]}</b>
              </div>
            </>
          ) : (
            <>
              <span className="fckick">On the floor</span>
              <Link href={`/clubs/${a.key}`} className="fcname">{a.name} <span className="arr">→</span></Link>
              <div className="fcrow">
                {a.rank ? <span><b>{ordinal(a.rank)}</b> · {a.won}–{a.lost}</span> : <span>Season not started</span>}
                {!!a.form?.length && <span className="form" aria-label={`Last ${a.form.length}: ${a.form.join(" ")}`}>{a.form.map((f, n) => <i key={n} className={f === "W" ? "w" : "l"} />)}</span>}
              </div>
              {a.next && <p className="fcnext">Next: {a.next.home ? "vs" : "at"} {a.next.oppKey ? <Link href={`/clubs/${a.next.oppKey}`}>{a.next.opp}</Link> : a.next.opp}{a.next.tip && <> · <LocalTime iso={a.next.tip} /></>}</p>}
            </>
          )}
        </div>
      </div>

      <div className="floordots" role="tablist" aria-label={liveScenes.length ? "Games on now" : "Choose a club for the arena"}>
        {scenes.map((x, n) => (
          <button key={x.key} type="button" role="tab" aria-selected={n === at} aria-label={x.kind === "live" ? `${x.a.name} v ${x.b.name}` : x.a.name}
            className={n === at ? "on" : ""} onClick={() => setI(n)} style={{ ["--dot" as string]: x.a.c1 }} />
        ))}
      </div>
    </div>
  );
}

function ordinal(n: number) {
  const s = ["th", "st", "nd", "rd"], v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}
