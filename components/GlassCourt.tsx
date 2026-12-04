"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { readTeam } from "./TeamHighlight";

// A whole arena seen from straight above, with an LED glass floor like the ones in the newest
// European arenas. Every 5 seconds the building "switches" to another club: its colours flood
// the stands, the painted keys and the light under the glass, its name is spelled out in the
// upper tier, its crest lights up at centre court, and a sweep of light crosses the floor.
// Scale: 100 units = 1 metre (court is 28 m × 15 m), with a 1.4 m LED apron around it.

export type FloorTeam = { key: string; name: string; crest: string | null; c1: string; c2: string };

const EVERY_MS = 5000;

function Half({ flip }: { flip?: boolean }) {
  return (
    <g transform={flip ? "translate(2800 0) scale(-1 1)" : undefined}>
      <path className="paint3" d="M0 90 H299 A675 675 0 0 1 299 1410 H0 Z" />
      <rect className="paintkey" x="0" y="505" width="580" height="490" />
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

export default function GlassCourt({ teams }: { teams: FloorTeam[] }) {
  const [i, setI] = useState(() => Math.max(0, teams.findIndex((t) => t.key === "panathinaikos")));
  const [paused, setPaused] = useState(false);

  // Start on the visitor's own team if they picked one.
  useEffect(() => {
    const mine = readTeam();
    const at = mine ? teams.findIndex((t) => t.key === mine.key) : -1;
    if (at >= 0) setI(at);
  }, [teams]);

  useEffect(() => {
    if (teams.length < 2 || paused) return;
    const id = setInterval(() => { if (!document.hidden) setI((n) => (n + 1) % teams.length); }, EVERY_MS);
    return () => clearInterval(id);
  }, [teams.length, paused]);

  if (!teams.length) return null;
  const t = teams[i];

  return (
    <div className="gcourt led" style={{ ["--c1" as string]: t.c1, ["--c2" as string]: t.c2 }}
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <svg viewBox="-1120 -1020 5040 3540" role="img" aria-label={`LED glass floor showing ${t.name}`}>
        <defs>
          <linearGradient id="gc-glass" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#0b1428" />
            <stop offset="1" stopColor="#050912" />
          </linearGradient>
          <radialGradient id="gc-under" cx="50%" cy="50%" r="60%">
            <stop offset="0" className="st1" stopOpacity=".85" />
            <stop offset="1" className="st1" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="gc-sweep" x1="0" x2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0" />
            <stop offset=".5" stopColor="#fff" stopOpacity=".22" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <pattern id="gc-led" width="24" height="24" patternUnits="userSpaceOnUse">
            <circle cx="12" cy="12" r="2.2" fill="#cfe0ff" fillOpacity=".06" />
          </pattern>
          <pattern id="gc-tiles" width="100" height="100" patternUnits="userSpaceOnUse">
            <path d="M100 0H0V100" fill="none" stroke="#9fc0ff" strokeOpacity=".08" strokeWidth="3" />
          </pattern>
          <filter id="gc-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="9" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <filter id="gc-soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="30" /></filter>
          <clipPath id="gc-clip"><rect x="-140" y="-140" width="3080" height="1780" rx="40" /></clipPath>
          <clipPath id="gc-bowl"><rect x="-980" y="-880" width="4760" height="3260" rx="900" /></clipPath>
          <pattern id="gc-seats" width="36" height="30" patternUnits="userSpaceOnUse">
            <rect x="4" y="8" width="26" height="12" rx="4" fill="#000" fillOpacity=".22" />
          </pattern>
        </defs>

        {/* the arena: roof ring with lights, upper tier, walkway, lower tier, all in the club's colours */}
        <rect x="-1080" y="-980" width="4960" height="3460" rx="1000" className="roof" />
        <g clipPath="url(#gc-bowl)">
          <rect x="-980" y="-880" width="4760" height="3260" rx="900" className="tier upper" />
          <rect x="-560" y="-500" width="3920" height="2500" rx="560" className="walk" />
          <rect x="-520" y="-460" width="3840" height="2420" rx="520" className="tier lower" />
          <rect x="-980" y="-880" width="4760" height="3260" fill="url(#gc-seats)" />
          <g className="aisles">
            {Array.from({ length: 48 }, (_, n) => { const a = (n * Math.PI * 2) / 48; return <line key={n} x1="1400" y1="750" x2={1400 + Math.cos(a) * 4000} y2={750 + Math.sin(a) * 4000} />; })}
          </g>
          <g key={`n-${t.key}`} className="names">
            <text x="1400" y="-640" className="standname" fontSize={300} fontWeight={900} textLength={t.name.length > 14 ? 3300 : undefined} lengthAdjust="spacingAndGlyphs">{t.name.toUpperCase()}</text>
            <text x="1400" y="-640" className="standname" fontSize={300} fontWeight={900} transform="rotate(180 1400 750)" textLength={t.name.length > 14 ? 3300 : undefined} lengthAdjust="spacingAndGlyphs">{t.name.toUpperCase()}</text>
          </g>
        </g>
        <rect x="-1030" y="-930" width="4860" height="3360" rx="950" className="lights" filter="url(#gc-glow)" />

        <g clipPath="url(#gc-clip)">
          {/* LED apron around the court, in the club's colour */}
          <rect x="-140" y="-140" width="3080" height="1780" className="apron" />
          <rect x="-140" y="-140" width="3080" height="1780" fill="url(#gc-led)" />
          {/* the playing surface */}
          <rect width="2800" height="1500" fill="url(#gc-glass)" />
          <rect width="2800" height="1500" fill="url(#gc-tiles)" />
          <rect width="2800" height="1500" fill="url(#gc-led)" />
          <ellipse className="under" cx="1400" cy="750" rx="1150" ry="720" fill="url(#gc-under)" />
          <Half />
          <Half flip />
          <circle className="paintmid" cx="1400" cy="750" r="180" />


          <g className="lines" filter="url(#gc-glow)">
            <rect className="ln" pathLength={1} x="0" y="0" width="2800" height="1500" />
            <line className="ln" pathLength={1} x1="1400" y1="0" x2="1400" y2="1500" />
            <circle className="ln" pathLength={1} cx="1400" cy="750" r="180" />
          </g>

          {/* centre-court crest: every crest is stacked so the change is a smooth cross-fade */}
          <circle className="halo" cx="1400" cy="750" r="200" filter="url(#gc-soft)" />
          <circle className="disc" cx="1400" cy="750" r="150" />
          {teams.map((x, n) => x.crest ? (
            <image key={x.key} href={x.crest} x="1290" y="640" width="220" height="220" preserveAspectRatio="xMidYMid meet" className={n === i ? "crestimg on" : "crestimg"} />
          ) : null)}

          {/* a sweep of light across the glass at each change */}
          <rect key={`s-${i}`} className="wipe" x="-900" y="-140" width="900" height="1780" fill="url(#gc-sweep)" />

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
      <div className="floorbar">
        <Link href={`/clubs/${t.key}`} className="floorname"><span>On the floor</span> <b>{t.name}</b> <span className="arr">→</span></Link>
        <div className="floordots" role="tablist" aria-label="Choose a club for the floor">
          {teams.map((x, n) => (
            <button key={x.key} type="button" role="tab" aria-selected={n === i} aria-label={x.name} className={n === i ? "on" : ""} onClick={() => setI(n)} style={{ ["--dot" as string]: x.c1 }} />
          ))}
        </div>
      </div>
    </div>
  );
}
