import Link from "next/link";
import NewsletterForm from "./NewsletterForm";

export default function Footer() {
  return (
    <footer className="foot">
      <div className="wrap footgrid">
        <div id="signup">
          <h2 className="h3">The EuroLeague in 5 minutes a week.</h2>
          <p className="muted">Every round&apos;s results, one club to know and one prospect to watch. Free.</p>
          <NewsletterForm source="footer" />
        </div>
        <div>
          <b>Follow</b>
          <ul><li><Link href="/updates">Weekly updates</Link></li><li><Link href="/scores">Results</Link></li><li><Link href="/standings">Standings</Link></li><li><Link href="/clubs">Clubs</Link></li></ul>
        </div>
        <div>
          <b>Learn</b>
          <ul><li><Link href="/start-here">Guide</Link></li><li><Link href="/watch">How to watch</Link></li><li><Link href="/rules">Rules</Link></li><li><Link href="/pipeline">Europe to the NBA</Link></li><li><Link href="/history">History</Link></li><li><Link href="/about">About</Link></li></ul>
        </div>
      </div>
      <div className="wrap fine">© {new Date().getFullYear()} Hoops Abroad · hoopsabroad.com · An independent fan site, not affiliated with the EuroLeague, FIBA, the NBA or any club. Club names and crests belong to their owners.</div>
    </footer>
  );
}
