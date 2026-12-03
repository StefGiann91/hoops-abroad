import Link from "next/link";

export default function NotFound() {
  return (
    <section className="band pagehead" style={{ minHeight: "60vh" }}><div className="wrap">
      <h1>Airball.</h1>
      <p>That page doesn&apos;t exist. Try the scores or pick a club.</p>
      <div className="btns"><Link className="btn dark" href="/scores">Scores</Link><Link className="btn ghost" href="/clubs">Clubs</Link></div>
    </div></section>
  );
}
