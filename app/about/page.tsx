import type { Metadata } from "next";
import NewsletterForm from "@/components/NewsletterForm";

export const metadata: Metadata = { title: "About", description: "Why Hoops Abroad exists." };

export default function About() {
  return (
    <>
      <header className="pagehead"><div className="wrap"><h1>About Hoops Abroad</h1><p>We help American basketball fans follow the game in Europe.</p></div></header>
      <section className="band"><div className="wrap" style={{ maxWidth: 760 }}>
        <p className="lede">Some of the best basketball in the world is played on weekday afternoons, US time, in arenas most American fans have never heard of.</p>
        <p>Hoops Abroad explains it in plain NBA language: which games matter, which clubs to follow, how the rules differ, and which players you&apos;ll be hearing about in two years.</p>
        <p>The site comes first. A podcast follows.</p>
        <p className="note">An independent fan site. Not affiliated with the EuroLeague, FIBA, the NBA or any club.</p>
      </div></section>
      <section className="band alt"><div className="wrap"><h2 className="h2">Get the weekly email</h2><NewsletterForm source="about" /></div></section>
    </>
  );
}
