import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SignUpForm } from "../AuthForms";
import { currentUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Join free" };
export const dynamic = "force-dynamic";

export default async function Signup({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const next = (await searchParams).next || "/account";
  if (await currentUser()) redirect("/account");
  return (
    <section className="band"><div className="wrap"><div className="authbox card">
      <h1>Join Hoops Abroad</h1>
      <p className="muted">Free. Get the weekly email and follow the EuroLeague with us.</p>
      <SignUpForm next={next} />
    </div></div></section>
  );
}
