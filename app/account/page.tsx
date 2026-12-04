import type { Metadata } from "next";
import Link from "next/link";
import { AccountForm } from "../AuthForms";
import { signOut } from "../actions";
import { adminEmails, requireUser } from "@/lib/auth";
import { one } from "@/lib/db";

export const metadata: Metadata = { title: "Your account" };
export const dynamic = "force-dynamic";

export default async function Account({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  const u = await requireUser("/account");
  const sub = await one("select 1 from subscribers where email = $1 and unsubscribed_at is null", [u.email]);
  const denied = (await searchParams).denied;
  const team = adminEmails().length;
  return (
    <section className="band"><div className="wrap"><div className="authbox card">
      {denied && u.role !== "admin" && (
        <p className="notice">
          That area is for the Hoops Abroad team only. You&apos;re signed in as <b>{u.email}</b>.{" "}
          {team === 0 ? "No team emails are set on the server yet, so nobody can open it." : `That email isn't ${team === 1 ? "the one" : `one of the ${team}`} on the team list.`}
        </p>
      )}
      <h1>Your account</h1>
      <p className="muted">{u.email}{u.role === "admin" && <> · <Link href="/admin">Admin</Link></>}</p>
      {u.role === "admin" && <p><Link className="btn" href="/admin/posts/new">Write or upload a post</Link></p>}
      <AccountForm name={u.name} subscribed={!!sub} />
      <form action={signOut} style={{ marginTop: 20 }}><button className="btn ghost">Sign out</button></form>
    </div></div></section>
  );
}
