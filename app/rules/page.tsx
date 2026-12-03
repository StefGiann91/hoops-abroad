import type { Metadata } from "next";

export const metadata: Metadata = { title: "Rules", description: "NBA rules against European FIBA rules: what's different." };

const RULES = [
  ["Game length", "48 min, four 12-min quarters", "40 min, four 10-min quarters", "Fewer possessions, so every one counts more."],
  ["Fouls to foul out", "6", "5", "Stars sit with foul trouble more often."],
  ["Three-point line", "23 ft 9 in (22 ft corner)", "6.75 m, about 22 ft 2 in", "A slightly shorter arc all the way around."],
  ["Goaltending", "Ball can't be touched on or above the rim", "Ball can be touched once it has hit the rim", "Big men can tip the ball out of the cylinder."],
  ["Defensive three seconds", "Yes", "No", "Teams can keep a big man parked in the paint."],
  ["Court size", "94 × 50 ft", "28 × 15 m, about 92 × 49 ft", "Slightly tighter spacing."],
  ["Timeouts", "Called by players or coaches", "Called by coaches only", "Players can't bail themselves out with a timeout."],
  ["Overtime", "5 minutes", "5 minutes", "The same, for once."],
];

export default function Rules() {
  return (
    <>
      <header className="pagehead"><div className="wrap"><h1>Same sport, different rules</h1><p>European games use FIBA rules. These are the differences you&apos;ll notice in your first game.</p></div></header>
      <section className="band"><div className="wrap">
        <div className="scroll"><table className="table stack">
          <thead><tr><th>Rule</th><th>NBA</th><th>Europe (FIBA)</th><th>What you&apos;ll notice</th></tr></thead>
          <tbody>{RULES.map((r) => <tr key={r[0]}>{r.map((x, i) => <td key={i} data-l={["Rule", "NBA", "Europe (FIBA)", "What you'll notice"][i]}>{x}</td>)}</tr>)}</tbody>
        </table></div>
      </div></section>
    </>
  );
}
