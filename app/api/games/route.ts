import { NextResponse } from "next/server";
import { getGames, isDate } from "@/lib/data";

export async function GET(req: Request) {
  const date = new URL(req.url).searchParams.get("date");
  if (!isDate(date)) return NextResponse.json({ error: "Pass ?date=YYYY-MM-DD" }, { status: 400 });
  const feed = await getGames(date);
  return NextResponse.json(feed, { headers: { "Cache-Control": "public, s-maxage=20, stale-while-revalidate=40" } });
}
