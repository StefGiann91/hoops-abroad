import { currentUser } from "@/lib/auth";
import { q } from "@/lib/db";

export async function GET() {
  const u = await currentUser();
  if (u?.role !== "admin") return new Response("Not found", { status: 404 });
  const rows = await q<{ email: string; source: string; created_at: Date }>(
    "select email, source, created_at from subscribers where unsubscribed_at is null order by created_at");
  const cell = (v: string) => (/[",\n]/.test(v) || /^[=+\-@]/.test(v) ? `"${v.replace(/"/g, '""').replace(/^([=+\-@])/, "'$1")}"` : v);
  const csv = ["email,source,subscribed_at", ...rows.map((r) => [r.email, r.source, r.created_at.toISOString()].map(cell).join(","))].join("\n");
  return new Response(csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": "attachment; filename=hoops-abroad-subscribers.csv", "Cache-Control": "no-store" } });
}
