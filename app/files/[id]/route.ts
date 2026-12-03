import { currentUser } from "@/lib/auth";
import { hasDb, one } from "@/lib/db";

// Serves uploaded files. Files attached to drafts are only visible to admins.
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!hasDb() || !Number.isInteger(id)) return new Response("Not found", { status: 404 });
  const f = await one<{ name: string; mime: string; data: Buffer; published: boolean | null; post_id: number | null }>(
    "select f.name, f.mime, f.data, f.post_id, p.published from files f left join posts p on p.id = f.post_id where f.id = $1", [id]);
  if (!f) return new Response("Not found", { status: 404 });
  if (f.post_id && !f.published) {
    const u = await currentUser();
    if (u?.role !== "admin") return new Response("Not found", { status: 404 });
  }
  const inline = /^image\//.test(f.mime) || f.mime === "application/pdf";
  return new Response(new Uint8Array(f.data), {
    headers: {
      "Content-Type": f.mime,
      "Content-Disposition": `${inline ? "inline" : "attachment"}; filename*=UTF-8''${encodeURIComponent(f.name)}`,
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; sandbox",
      "Cache-Control": f.post_id && !f.published ? "private, no-store" : "public, max-age=3600",
    },
  });
}
