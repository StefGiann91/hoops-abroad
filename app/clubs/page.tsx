import type { Metadata } from "next";
import ClubBrowser from "@/components/ClubBrowser";
import ClubMap from "@/components/ClubMap";
import { allClubs } from "@/lib/league";

export const metadata: Metadata = { title: "Clubs", description: "Every EuroLeague club: logos, rosters, history and trophies." };
export const dynamic = "force-dynamic";

export default async function Clubs() {
  const clubs = await allClubs();
  const pins = clubs.filter((c) => c.lat != null).map((c) => ({ key: c.key, name: c.name, lat: c.lat!, lon: c.lon!, crest: c.crest }));
  return (
    <>
      <header className="pagehead"><div className="wrap"><h1>Clubs</h1><p className="lede">Every EuroLeague club, from Madrid to Dubai. Pick one to see its roster, history and trophies.</p></div></header>
      <section className="band"><div className="wrap">
        <div className="card mapcard"><ClubMap pins={pins} width={1000} height={460} /></div>
        <ClubBrowser clubs={clubs} />
      </div></section>
    </>
  );
}
