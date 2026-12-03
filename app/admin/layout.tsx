import type { Metadata } from "next";
import AdminNav from "./AdminNav";
import { requireAdmin } from "@/lib/auth";
import { hasDb } from "@/lib/db";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!hasDb()) return <section className="band"><div className="wrap"><h1>Admin</h1><p className="notice">The database isn&apos;t connected. Set DATABASE_URL on Render.</p></div></section>;
  await requireAdmin();
  return <section className="band"><div className="wrap admin"><AdminNav /><div>{children}</div></div></section>;
}
