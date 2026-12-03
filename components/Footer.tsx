import Link from "next/link";

export default function Footer() {
  return (
    <footer className="band">
      <div className="wrap">
        <div>
          <b>Hoops Abroad</b>
          European basketball for American fans, at hoopsabroad.com. The podcast is on the way.
          <p className="note" style={{ color: "#b9b0a6" }}>An independent fan site. Not affiliated with the EuroLeague, FIBA, the NBA or any club. Club badges on this site are our own drawings in club colours.</p>
        </div>
        <div>
          <b>Follow the game</b>
          <ul><li><Link href="/scores">Scores</Link></li><li><Link href="/standings">Standings</Link></li><li><Link href="/clubs">Clubs</Link></li><li><Link href="/history">History and trophies</Link></li></ul>
        </div>
        <div>
          <b>New here?</b>
          <ul><li><Link href="/start-here">Start here</Link></li><li><Link href="/watch">How to watch</Link></li><li><Link href="/rules">Rules</Link></li><li><Link href="/pipeline">Europe to the NBA</Link></li><li><Link href="/about">About</Link></li></ul>
        </div>
      </div>
    </footer>
  );
}
