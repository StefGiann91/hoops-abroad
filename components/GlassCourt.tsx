// A FIBA court seen from straight above, drawn as an LED glass floor:
// the lines draw themselves in, light pulses under the glass, a sheen sweeps across,
// and a glowing ball runs a play and scores. Pure SVG + CSS, so it is light and sharp.
// Scale: 100 units = 1 metre (court is 28 m × 15 m).

function Half({ flip }: { flip?: boolean }) {
  return (
    <g transform={flip ? "translate(2800 0) scale(-1 1)" : undefined}>
      <rect className="ln" pathLength={1} x="0" y="505" width="580" height="490" />
      <circle className="ln" pathLength={1} cx="580" cy="750" r="180" />
      <path className="ln" pathLength={1} d="M0 90 H299 A675 675 0 0 1 299 1410 H0" />
      <path className="ln thin" pathLength={1} d="M157.5 625 A125 125 0 0 1 157.5 875" />
      <line className="ln board" pathLength={1} x1="120" y1="660" x2="120" y2="840" />
      <circle className="ln hoop" pathLength={1} cx="157.5" cy="750" r="23" />
    </g>
  );
}

export default function GlassCourt() {
  return (
    <div className="gcourt" aria-hidden="true">
      <svg viewBox="-60 -60 2920 1620" role="presentation">
        <defs>
          <linearGradient id="gc-glass" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#0b1428" />
            <stop offset="1" stopColor="#060b18" />
          </linearGradient>
          <radialGradient id="gc-under" cx="50%" cy="50%" r="60%">
            <stop offset="0" stopColor="var(--team, #3d7bff)" stopOpacity=".55" />
            <stop offset="1" stopColor="var(--team, #3d7bff)" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="gc-sheen" x1="0" x2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0" />
            <stop offset=".5" stopColor="#fff" stopOpacity=".09" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <pattern id="gc-tiles" width="100" height="100" patternUnits="userSpaceOnUse">
            <path d="M100 0H0V100" fill="none" stroke="#9fc0ff" strokeOpacity=".07" strokeWidth="3" />
          </pattern>
          <filter id="gc-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="9" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <clipPath id="gc-clip"><rect x="0" y="0" width="2800" height="1500" rx="6" /></clipPath>
        </defs>

        <rect x="-60" y="-60" width="2920" height="1620" rx="40" fill="#050913" />
        <g clipPath="url(#gc-clip)">
          <rect width="2800" height="1500" fill="url(#gc-glass)" />
          <rect width="2800" height="1500" fill="url(#gc-tiles)" />
          <ellipse className="under" cx="1400" cy="750" rx="1100" ry="700" fill="url(#gc-under)" />
          <circle className="ripple" cx="1400" cy="750" r="180" />
          <circle className="ripple r2" cx="1400" cy="750" r="180" />
          <rect className="sheen" x="-900" y="0" width="900" height="1500" fill="url(#gc-sheen)" />
        </g>

        <g className="lines" filter="url(#gc-glow)">
          <rect className="ln" pathLength={1} x="0" y="0" width="2800" height="1500" />
          <line className="ln" pathLength={1} x1="1400" y1="0" x2="1400" y2="1500" />
          <circle className="ln" pathLength={1} cx="1400" cy="750" r="180" />
          <Half />
          <Half flip />
        </g>

        <g className="play">
          <path id="gc-play" d="M1400 750 C1700 420 2100 380 2330 520 S2560 760 2642 750" fill="none" />
          <circle className="ball" r="30">
            <animateMotion dur="5s" repeatCount="indefinite" keyPoints="0;1;1" keyTimes="0;.7;1" calcMode="linear" rotate="auto">
              <mpath href="#gc-play" />
            </animateMotion>
          </circle>
          <circle className="score" cx="2642" cy="750" r="40" />
        </g>
      </svg>
    </div>
  );
}
