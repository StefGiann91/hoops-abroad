import type React from "react";
// The arena panorama on the home page. Drawn with a fixed seed so server and browser agree.
export default function Arena() {
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const tones = ["#2a1a10", "#3a2416", "#1d120b", "#4a2c18"];
  const fans: React.ReactElement[] = [];
  for (let row = 0; row < 9; row++) {
    const y = 40 + row * 30, r = 9 + row * 0.9, step = r * 2.3;
    for (let x = -10; x < 1220; x += step) {
      const fill = tones[Math.floor(rnd() * 4)];
      const jx = x + rnd() * 6, jy = y + rnd() * 5;
      fans.push(<g key={`${row}-${x}`} fill={fill}><circle cx={jx.toFixed(1)} cy={jy.toFixed(1)} r={r.toFixed(1)} /><rect x={(jx - r * 1.1).toFixed(1)} y={(y + r * 0.8).toFixed(1)} width={(r * 2.2).toFixed(1)} height={(r * 2).toFixed(1)} rx={r.toFixed(1)} /></g>);
    }
  }
  const scarves = Array.from({ length: 28 }, (_, i) => {
    const x = Math.round(rnd() * 1200), y = Math.round(60 + rnd() * 200), a = Math.round(rnd() * 30 - 15);
    return <rect key={i} x={x} y={y} width="34" height="7" rx="2" fill={rnd() > 0.5 ? "#c8102e" : "#f3eee8"} transform={`rotate(${a} ${x} ${y})`} />;
  });
  const flares = [[180, 200], [420, 150], [760, 190], [1010, 160]].map(([x, y]) => (
    <g key={x}><ellipse cx={x} cy={y - 70} rx="120" ry="80" fill="url(#smoke)" /><circle cx={x} cy={y} r="26" fill="url(#glow)" /><circle cx={x} cy={y} r="7" fill="#fff3c4" /></g>
  ));
  const boards = Array.from({ length: 20 }, (_, i) => <rect key={i} x={i * 60} y="330" width="58" height="90" fill={i % 2 ? "#d9a464" : "#e3b376"} />);
  return (
    <div className="arena" role="img" aria-label="Illustration of a packed European arena with flares in the stands, a backboard and a ball in flight">
      <svg viewBox="0 0 1200 420" preserveAspectRatio="xMaxYMax slice">
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#120a06" /><stop offset="1" stopColor="#3b1f10" /></linearGradient>
          <radialGradient id="glow"><stop offset="0" stopColor="#ffcf6b" /><stop offset=".4" stopColor="#ff5a1f" stopOpacity=".9" /><stop offset="1" stopColor="#ff3b1f" stopOpacity="0" /></radialGradient>
          <radialGradient id="smoke"><stop offset="0" stopColor="#ff5a2a" stopOpacity=".55" /><stop offset="1" stopColor="#c8102e" stopOpacity="0" /></radialGradient>
          <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f0c383" /><stop offset="1" stopColor="#c98a45" /></linearGradient>
          <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".55" /><stop offset="1" stopColor="#fff" stopOpacity=".15" /></linearGradient>
          <radialGradient id="ballg" cx=".35" cy=".35"><stop offset="0" stopColor="#ff9a52" /><stop offset="1" stopColor="#c2410c" /></radialGradient>
        </defs>
        <rect width="1200" height="420" fill="url(#sky)" />
        {fans}{flares}{scarves}
        <rect x="0" y="300" width="1200" height="30" fill="#e8591a" />
        <rect x="0" y="300" width="1200" height="4" fill="#fff" opacity=".35" />
        {boards}
        <rect x="0" y="330" width="1200" height="90" fill="url(#floor)" opacity=".55" />
        <path d="M0 372H1200" stroke="#fff" strokeWidth="3" opacity=".8" />
        <path d="M780 420A260 60 0 0 1 1200 360" stroke="#fff" strokeWidth="3" fill="none" opacity=".8" />
        <ellipse cx="1000" cy="412" rx="150" ry="10" fill="#000" opacity=".22" />
        <rect x="1060" y="190" width="18" height="222" fill="#1b1b1b" /><rect x="1060" y="190" width="5" height="222" fill="#555" />
        <rect x="1030" y="395" width="80" height="20" rx="4" fill="#1b1b1b" />
        <rect x="905" y="80" width="190" height="120" rx="4" fill="url(#glass)" stroke="#fff" strokeWidth="5" />
        <rect x="965" y="130" width="70" height="52" fill="none" stroke="#fff" strokeWidth="4" />
        <path d="M1060 140H1080" stroke="#1b1b1b" strokeWidth="8" />
        <ellipse cx="1000" cy="186" rx="38" ry="7" fill="none" stroke="#e8591a" strokeWidth="6" />
        <path d="M964 188L976 236M984 190L988 238M1000 192V240M1016 190L1012 238M1036 188L1024 236M970 212H1030M976 236H1024" stroke="#fff" strokeWidth="2.4" fill="none" opacity=".9" />
        <path d="M120 300Q520 -60 990 150" stroke="#fff" strokeWidth="2" strokeDasharray="4 10" fill="none" opacity=".45" />
        <g id="ball"><circle cx="760" cy="58" r="26" fill="url(#ballg)" /><path d="M734 58H786M760 32V84M742 40c10 10 10 26 0 36M778 40c-10 10-10 26 0 36" stroke="#3a1606" strokeWidth="2.2" fill="none" /></g>
      </svg>
    </div>
  );
}
