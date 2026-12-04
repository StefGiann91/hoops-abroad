import type { Metadata } from "next";
import Link from "next/link";
import { AccountForm } from "../AuthForms";
import { signOut } from "../actions";
import { requireUser } from "@/lib/auth";
import { one } from "@/lib/db";

export const metadata: Metadata = { title: "Your account" };
export const dynamic = "force-dynamic";

export default async function Account({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  const u = await requireUser("/account");
  const sub = await one("select 1 from subscribers where email = $1 and unsubscribed_at is null", [u.email]);
  const denied = (await searchParams).denied;
  return (
    <section className="band"><div className="wrap"><div className="authbox card">
      {denied && <p className="notice">That area is for the Hoops Abroad team only. You&apos;re signed in as {u.email}, which isn&apos;t a team account.</p>}
      <h1>Your account</h1>
      <p className="muted">{u.email}{u.role === "admin" && <> · <Link href="/admin">Admin</Link></>}</p>
      <AccountForm name={u.name} subscribed={!!sub} />
      <form action={signOut} style={{ marginTop: 20 }}><button className="btn ghost">Sign out</button></form>
    </div></div></section>
  );
}
