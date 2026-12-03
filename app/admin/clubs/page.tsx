import Link from "next/link";
import { AddClubForm, SyncForm } from "../Forms";
import Crest from "@/components/Crest";
import { q } from "@/lib/db";
import { defaultSeason } from "@/lib/euroleague";

export default async function AdminClubs() {
  const clubs = await q<{ code: string; name: string; crest_url: string; logo_file_id: number | null; players: number; synced_at: Date | null }>(
    "select c.code, c.name, c.crest_url, c.logo_file_id, c.synced_at, (select count(*) from players p where p.club_code = c.code)::int as players from clubs c order by c.name");
  return (
    <>
      <h1 className="h2" style={{ marginBottom: 20 }}>Clubs &amp; sync</h1>
      <SyncForm season={defaultSeason()} />
      <h2 className="h3" style={{ margin: "28px 0 10px" }}>Clubs in the database</h2>
      {clubs.length ? (
        <div className="scroll"><table className="table">
          <thead><tr><th>Club</th><th>Code</th><th className="n">Players</th><th>Last sync</th></tr></thead>
          <tbody>{clubs.map((c) => (
            <tr key={c.code}><td><span className="cl"><Crest src={c.logo_file_id ? `/files/${c.logo_file_id}` : c.crest_url || null} name={c.name} size={26} /><Link href={`/admin/clubs/${c.code}`}>{c.name}</Link></span></td>
              <td className="muted">{c.code}</td><td className="n">{c.players}</td><td className="muted">{c.synced_at ? c.synced_at.toLocaleDateString("en-US") : "Added by hand"}</td></tr>
          ))}</tbody>
        </table></div>
      ) : <p className="muted">No clubs yet. Run the sync above. Until then the site shows our built-in list of 20 clubs.</p>}
      <div style={{ marginTop: 24 }}><AddClubForm /></div>
    </>
  );
}
