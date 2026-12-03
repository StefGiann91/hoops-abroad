import Link from "next/link";
import { notFound } from "next/navigation";
import { ClubForm } from "../../Forms";
import { one, q } from "@/lib/db";

export default async function AdminClub({ params }: { params: Promise<{ code: string }> }) {
  const code = (await params).code;
  const club = await one<{ code: string; name: string; city: string; country: string; arena: string; catalog_slug: string | null }>("select * from clubs where code = $1", [code]);
  if (!club) notFound();
  const players = await q<{ number: string; name: string; position: string; nationality: string; height: string }>(
    "select number, name, position, nationality, height from players where club_code = $1 order by name", [code]);
  const roster = players.map((p) => [p.number, p.name, p.position, p.nationality, p.height].join(", ")).join("\n");
  return (
    <>
      <div className="headrow"><h1 className="h2">{club.name}</h1><Link className="more" href={`/clubs/${club.catalog_slug ?? club.code.toLowerCase()}`}>View on site →</Link></div>
      <ClubForm club={club} roster={roster} />
    </>
  );
}
