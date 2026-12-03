import type { Metadata } from "next";
import ClubBrowser from "@/components/ClubBrowser";

export const metadata: Metadata = { title: "Clubs", description: "Find a European basketball club to follow: rivalries, atmosphere, contenders and history." };

export default function Clubs() {
  return (
    <>
      <header className="band pagehead"><div className="wrap"><h1>Pick a club to follow</h1><p>You don&apos;t need a team to start watching, but it helps. Choose what you care about and we&apos;ll narrow it down.</p></div></header>
      <section className="band"><div className="wrap"><ClubBrowser /></div></section>
    </>
  );
}
