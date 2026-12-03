import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SignInForm } from "../AuthForms";
import { currentUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Sign in" };
export const dynamic = "force-dynamic";

export default async function Login({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const next = (await searchParams).next || "/account";
  if (await currentUser()) redirect(next.startsWith("/") ? next : "/account");
  return <section className="band"><div className="wrap"><div className="authbox card"><h1>Sign in</h1><p className="muted">Welcome back.</p><SignInForm next={next} /></div></div></section>;
}
