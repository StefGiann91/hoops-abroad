"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import LocalTime from "./LocalTime";
import { useLiveGames } from "./live";
import { readTeam } from "./TeamHighlight";

// A whole arena, seen from straight above, with an LED glass floor like the ones in the newest
// European arenas.
//  · Every 5 seconds the building switches to another club: its colours flood the stands, keys
//    and the light under the glass, its name circles the arena on an LED ribbon board, its crest lights
//    up at centre court and is projected huge across the floor.
//  · While games are on, it shows those games instead: the stands split into both clubs'
//    colours, both crests on the floor and the live score on the card.
//  · The crowd is alive: a wave of light runs around the bowl, phone lights twinkle and
//    spotlights sweep the floor.
// Swipe, the arrow keys or the dots change club. Nothing moves for reduced-motion visitors.
// Scale: 100 units = 1 metre (court is 28 m × 15 m), with a 1.4 m LED apron around it.

export type FloorTeam = {
  key: string; code: string | null; name: string; crest: string | null; c1: string; c2: string;
  rank?: number; won?: number; lost?: number; form?: string[];
  next: { id: number; home: boolean; opp: string; oppKey: string | null; tip: string | null } | null;
};

const EVERY_MS = 5000;
const CX = 1400, CY = 750;
const RIBBON_SPEED = 300; // court units per second
const RIBBON_LEAD = (RIBBON_SPEED * EVERY_MS) / 2000; // how far before centre the name starts
const HALF_RING = 6642; // length of each half of the ribbon board, in court units
const RUN_CENTRE = 3321; // middle of the long straight, measured along each half

// Phone lights and camera flashes in the stands: fixed pseudo-random spots in the bowl.
const SPARKS = (() => {
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const out: { x: number; y: number; d: number; t: number }[] = [];
  while (out.length < 140) {
    const x = -900 + rnd() * 4600, y = -800 + rnd() * 3100;
    const inCourt = x > -170 && x < 2970 && y > -170 && y < 1670;
    const nx = (x - CX) / 2300, ny = (y - CY) / 1560;
    if (inCourt || nx * nx + ny * ny > 1.02) continue;
    out.push({ x: Math.round(x), y: Math.round(y), d: Math.round(rnd() * 60) / 10, t: 2 + Math.round(rnd() * 40) / 10 });
  }
  return out;
})();

function Half({ flip }: { flip?: boolean }) {
  return (
    <g transform={flip ? "translate(2800 0) scale(-1 1)" : undefined}>
      <path className={flip ? "paint3 away" : "paint3"} d="M0 90 H299 A675 675 0 0 1 299 1410 H0 Z" />
      <rect className={flip ? "paintkey away" : "paintkey"} x="0" y="505" width="580" height="490" />
      <g className="lines">
        <rect className="ln" pathLength={1} x="0" y="505" width="580" height="490" />
        <circle className="ln" pathLength={1} cx="580" cy="750" r="180" />
        <path className="ln" pathLength={1} d="M0 90 H299 A675 675 0 0 1 299 1410 H0" />
        <path className="ln thin" pathLength={1} d="M157.5 625 A125 125 0 0 1 157.5 875" />
        <line className="ln board" pathLength={1} x1="120" y1="660" x2="120" y2="840" />
        <circle className="ln hoop" pathLength={1} cx="157.5" cy="750" r="23" />
      </g>
    </g>
  );
}

type Scene =
  | { kind: "team"; key: string; a: FloorTeam }
  | { kind: "live"; key: string; a: FloorTeam; b: FloorTeam; score: [number, number]; label: string };

export default function GlassCourt({ teams }: { teams: FloorTeam[] }) {
  const live = useLiveGames();
  const [i, setI] = useState(() => Math.max(0, teams.findIndex((t) => t.key === "panathinaikos")));
  const [paused, setPaused] = useState(false);
  const [still, setStill] = useState(false); // visitor asked for reduced motion
  useEffect(() => setStill(matchMedia("(prefers-reduced-motion: reduce)").matches), []);
  const cam = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);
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

  // The name glides round the arena, clockwise, about 30 steps a second. Each time the club
  // changes, the name starts just left of centre on the top run (and right of centre on the
  // bottom run) so that it passes the middle of the long sides, upright and easy to read,
  // during the club's 5 seconds. Paused while the tab is hidden or motion is reduced.
  const sceneStart = useRef(0);
  useEffect(() => { sceneStart.current = performance.now(); }, [s?.key]);
  useEffect(() => {
    if (still) return;
    let raf = 0, last = 0;
    const tick = (t: number) => {
      raf = requestAnimationFrame(tick);
      if (document.hidden || t - last < 33) return;
      last = t;
      const travelled = ((t - sceneStart.current) / 1000) * RIBBON_SPEED - RIBBON_LEAD;
      root.current?.querySelectorAll<SVGTextPathElement>(".ribbontext textPath").forEach((el) => {
        const dir = Number(el.dataset.dir), lap = Number(el.dataset.lap);
        const mid = RUN_CENTRE + dir * travelled;
        const pos = ((mid % HALF_RING) + HALF_RING) % HALF_RING;
        el.setAttribute("startOffset", String(Math.round(pos - lap * HALF_RING)));
      });
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [still]);

  // A quick zoom at each change.
  useEffect(() => {
    if (!cam.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    cam.current.animate(
      [{ transform: "scale(1.06)" }, { transform: "none" }],
      { duration: 1100, easing: "cubic-bezier(.2,.8,.2,1)" },
    );
  }, [s?.key]);

  if (!s) return null;
  const go = (d: number) => setI((((at + d) % count) + count) % count);
  const a = s.a, b = s.kind === "live" ? s.b : null;
  const vars = { ["--c1" as string]: a.c1, ["--c2" as string]: a.c2, ["--c3" as string]: b ? b.c1 : a.c1 };
  const topName = a.name.toUpperCase(), bottomName = (b ?? a).name.toUpperCase();

  return (
    <div ref={root} className={`gcourt led${b ? " versus" : ""}`} style={vars}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => { touch.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => { const x0 = touch.current; touch.current = null; if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1); }}
      onKeyDown={(e) => { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); }}
      tabIndex={0} aria-roledescription="carousel" aria-label="EuroLeague arena. Use the arrow keys to change club.">
      <div className="stage">
        <div className="cam" ref={cam}>
          <svg viewBox="-1120 -1020 5040 3540" role="img" aria-label={b ? `${a.name} against ${b.name}, live` : `Arena in ${a.name} colours`}>
            <defs>
              <linearGradient id="gc-glass" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#0b1428" />
                <stop offset="1" stopColor="#050912" />
              </linearGradient>
              <radialGradient id="gc-under" cx="50%" cy="50%" r="60%">
                <stop offset="0" className="st1" stopOpacity=".85" />
                <stop offset="1" className="st1" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="gc-under2" cx="50%" cy="50%" r="60%">
                <stop offset="0" className="st3" stopOpacity=".85" />
                <stop offset="1" className="st3" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="gc-spot" cx="50%" cy="50%" r="50%">
                <stop offset="0" stopColor="#fff" stopOpacity=".3" />
                <stop offset="1" stopColor="#fff" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="gc-sweep" x1="0" x2="1">
                <stop offset="0" stopColor="#fff" stopOpacity="0" />
                <stop offset=".5" stopColor="#fff" stopOpacity=".22" />
                <stop offset="1" stopColor="#fff" stopOpacity="0" />
              </linearGradient>
              <radialGradient id="gc-wave" cx={CX} cy={CY} r="4200" gradientUnits="userSpaceOnUse">
                <stop offset=".3" stopColor="#fff" stopOpacity="0" />
                <stop offset=".6" stopColor="#fff" stopOpacity=".3" />
              </radialGradient>
              <pattern id="gc-led" width="24" height="24" patternUnits="userSpaceOnUse">
                <circle cx="12" cy="12" r="2.2" fill="#cfe0ff" fillOpacity=".06" />
              </pattern>
              <pattern id="gc-tiles" width="100" height="100" patternUnits="userSpaceOnUse">
                <path d="M100 0H0V100" fill="none" stroke="#9fc0ff" strokeOpacity=".08" strokeWidth="3" />
              </pattern>
              <pattern id="gc-seats" width="36" height="30" patternUnits="userSpaceOnUse">
                <rect x="4" y="8" width="26" height="12" rx="4" fill="#000" fillOpacity=".22" />
              </pattern>
              <filter id="gc-glow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="9" result="b" />
                <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
              </filter>
              <filter id="gc-soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="30" /></filter>
              <radialGradient id="gc-gap">
                <stop offset="0" stopColor="#04070f" stopOpacity="1" />
                <stop offset=".45" stopColor="#04070f" stopOpacity=".96" />
                <stop offset="1" stopColor="#04070f" stopOpacity="0" />
              </radialGradient>
              <path id="gc-top" d="M-790 750 V30 A720 720 0 0 1 -70 -690 H2870 A720 720 0 0 1 3590 30 V750" />
              <path id="gc-bottom" d="M-790 750 V1470 A720 720 0 0 0 -70 2190 H2870 A720 720 0 0 0 3590 1470 V750" />
              <clipPath id="gc-clip"><rect x="-140" y="-140" width="3080" height="1780" rx="40" /></clipPath>
              <clipPath id="gc-floor"><rect x="0" y="0" width="2800" height="1500" /></clipPath>
              <clipPath id="gc-bowl"><rect x="-980" y="-880" width="4760" height="3260" rx="900" /></clipPath>
              <clipPath id="gc-right"><rect x="1400" y="-1020" width="2520" height="3540" /></clipPath>
            </defs>

            {/* the arena: roof ring with lights, upper tier, walkway, lower tier */}
            <rect x="-1080" y="-980" width="4960" height="3460" rx="1000" className="roof" />
            <g clipPath="url(#gc-bowl)">
              <rect x="-980" y="-880" width="4760" height="3260" rx="900" className="tier upper" />
              <rect x="-560" y="-500" width="3920" height="2500" rx="560" className="walk" />
              <rect x="-520" y="-460" width="3840" height="2420" rx="520" className="tier lower" />
              {/* in live mode the away end of the building takes the away club's colours */}
              {b && (
                <g clipPath="url(#gc-right)">
                  <rect x="-980" y="-880" width="4760" height="3260" rx="900" className="tier upper away" />
                  <rect x="-560" y="-500" width="3920" height="2500" rx="560" className="walk" />
                  <rect x="-520" y="-460" width="3840" height="2420" rx="520" className="tier lower away" />
                </g>
              )}
              <rect x="-980" y="-880" width="4760" height="3260" fill="url(#gc-seats)" />
              {/* a wave of light running round the bowl */}
              <path className="wave" d={`M${CX} ${CY} L${CX + 4200} ${CY} A4200 4200 0 0 1 ${Math.round(CX + 4200 * Math.cos(0.55))} ${Math.round(CY + 4200 * Math.sin(0.55))} Z`} fill="url(#gc-wave)" />
              <g className="aisles">
                {Array.from({ length: 48 }, (_, n) => { const t = (n * Math.PI * 2) / 48; return <line key={n} x1={CX} y1={CY} x2={Math.round(CX + Math.cos(t) * 4000)} y2={Math.round(CY + Math.sin(t) * 4000)} />; })}
              </g>
              <g className="sparks">
                {SPARKS.map((p, n) => <circle key={n} cx={p.x} cy={p.y} r={n % 5 ? 7 : 11} style={{ animationDelay: `${p.d}s`, animationDuration: `${p.t}s` }} />)}
              </g>
              {/* LED ribbon board running round the upper tier. The club's name glides clockwise
                  along it: once on the top run and once on the bottom run, never repeated side by
                  side. Each run has its own path so the letters stay the right way up, and a second
                  copy one lap behind lets the name wrap round the end of its run. */}
              <rect x="-790" y="-690" width="4380" height="2880" rx="720" className="ribbon edge" />
              <rect x="-790" y="-690" width="4380" height="2880" rx="720" className="ribbon" />
              <g key={`n-${s.key}`} className="names" aria-hidden="true">
                {[{ id: "gc-top", n: topName, dir: 1 }, { id: "gc-bottom", n: bottomName, dir: -1 }].flatMap(({ id, n, dir }) => [0, 1].map((lap) => (
                  <text key={`${id}-${lap}`} className="ribbontext" dy="80" textAnchor="middle">
                    <textPath href={`#${id}`} startOffset={RUN_CENTRE - lap * HALF_RING} data-dir={dir} data-lap={lap}>{n}</textPath>
                  </text>
                )))}
              </g>
            {/* the two halves of the ribbon meet at the middle of each short side: the names fade
                  out and back in there, so the change of direction is not abrupt */}
              <ellipse cx="-790" cy={CY} rx="150" ry="300" fill="url(#gc-gap)" />
              <ellipse cx="3590" cy={CY} rx="150" ry="300" fill="url(#gc-gap)" />
            </g>
            <rect x="-1030" y="-930" width="4860" height="3360" rx="950" className="lights" filter="url(#gc-glow)" />

            <g clipPath="url(#gc-clip)">
              <rect x="-140" y="-140" width="3080" height="1780" className="apron" />
              {b && <rect x={CX} y="-140" width="1540" height="1780" className="apron away" />}
              <rect x="-140" y="-140" width="3080" height="1780" fill="url(#gc-led)" />
              <rect width="2800" height="1500" fill="url(#gc-glass)" />
              <rect width="2800" height="1500" fill="url(#gc-tiles)" />
              <rect width="2800" height="1500" fill="url(#gc-led)" />
              {b
                ? <><ellipse className="under" cx="700" cy={CY} rx="900" ry="700" fill="url(#gc-under)" /><ellipse className="under" cx="2100" cy={CY} rx="900" ry="700" fill="url(#gc-under2)" /></>
                : <ellipse className="under" cx={CX} cy={CY} rx="1150" ry="720" fill="url(#gc-under)" />}

              {/* the club's crest projected huge onto the glass */}
              <g clipPath="url(#gc-floor)">
                {a.crest && <image key={`p-${s.key}`} href={a.crest} x={b ? -50 : 650} y="0" width="1500" height="1500" className="projection" preserveAspectRatio="xMidYMid meet" />}
                {b?.crest && <image key={`p2-${s.key}`} href={b.crest} x="1350" y="0" width="1500" height="1500" className="projection" preserveAspectRatio="xMidYMid meet" />}
              </g>

              <Half />
              <Half flip />
              <circle className="paintmid" cx={CX} cy={CY} r="180" />

              <g className="lines" filter="url(#gc-glow)">
                <rect className="ln" pathLength={1} x="0" y="0" width="2800" height="1500" />
                <line className="ln" pathLength={1} x1={CX} y1="0" x2={CX} y2="1500" />
                <circle className="ln" pathLength={1} cx={CX} cy={CY} r="180" />
              </g>

              {/* spotlights sweeping the floor */}
              <g clipPath="url(#gc-floor)">
                <ellipse className="spot s1" cx="500" cy="400" rx="380" ry="300" fill="url(#gc-spot)" />
                <ellipse className="spot s2" cx="2300" cy="1100" rx="380" ry="300" fill="url(#gc-spot)" />
              </g>

              {/* centre-court crests; in club mode every crest is stacked so changes cross-fade */}
              {b ? (
                <>
                  <circle className="halo" cx="1060" cy={CY} r="250" filter="url(#gc-soft)" />
                  <circle className="halo away" cx="1740" cy={CY} r="250" filter="url(#gc-soft)" />
                  <circle className="disc" cx="1060" cy={CY} r="195" />
                  <circle className="disc away" cx="1740" cy={CY} r="195" />
                  {a.crest && <image href={a.crest} x="915" y="605" width="290" height="290" className="crestimg on" />}
                  {b.crest && <image href={b.crest} x="1595" y="605" width="290" height="290" className="crestimg on" />}
                </>
              ) : (
                <>
                  <circle className="halo" cx={CX} cy={CY} r="350" filter="url(#gc-soft)" />
                  <circle className="disc" cx={CX} cy={CY} r="275" />
                  {teams.map((x) => x.crest ? (
                    <image key={x.key} href={x.crest} x="1195" y="545" width="410" height="410" preserveAspectRatio="xMidYMid meet" className={x.key === a.key ? "crestimg on" : "crestimg"} />
                  ) : null)}
                </>
              )}

              <rect key={`s-${s.key}`} className="wipe" x="-900" y="-140" width="900" height="1780" fill="url(#gc-sweep)" />

              <g className="play">
                <path id="gc-play" d="M1400 750 C1700 420 2100 380 2330 520 S2560 760 2642 750" fill="none" />
                <circle className="ball" r="30">
                  <animateMotion dur="5s" repeatCount="indefinite" keyPoints="0;1;1" keyTimes="0;.7;1" calcMode="linear">
                    <mpath href="#gc-play" />
                  </animateMotion>
                </circle>
                <circle className="score" cx="2642" cy="750" r="40" />
              </g>
            </g>
          </svg>
        </div>
      </div>

      {/* the info card: real numbers for the club on the floor, or the live score */}
      <div className="floorcard" key={`c-${s.key}`} aria-live="polite">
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
