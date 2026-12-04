import { NextResponse } from "next/server";
import { liveReport } from "@/lib/live";

export const dynamic = "force-dynamic";

// Live scores for the games on right now. Pages poll this every 30 seconds during games.
export async function GET() {
  try {
    return NextResponse.json(await liveReport(), { headers: { "cache-control": "no-store" } });
  } catch (e) {
    console.error("live scores failed:", e);
    return NextResponse.json({ games: [], next: null, at: new Date().toISOString() }, { status: 200, headers: { "cache-control": "no-store" } });
  }
}
