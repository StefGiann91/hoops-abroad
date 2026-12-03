"use server";
import { randomBytes } from "node:crypto";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { adminEmails, clearAttempts, currentUser, endSession, hashPassword, startSession, tooManyAttempts, verifyPassword } from "@/lib/auth";
import { hasDb, one, q } from "@/lib/db";

export type FormState = { ok?: boolean; error?: string; message?: string };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const clean = (v: FormDataEntryValue | null) => String(v ?? "").trim();
const safeNext = (n: string) => (n.startsWith("/") && !n.startsWith("//") ? n : "/account");

async function subscribe(email: string, source: string) {
  await q(
    `insert into subscribers (email, token, source) values ($1, $2, $3)
     on conflict (email) do update set unsubscribed_at = null`,
    [email, randomBytes(18).toString("base64url"), source],
  );
}

export async function signUp(_: FormState, fd: FormData): Promise<FormState> {
  if (!hasDb()) return { error: "Accounts aren't available until the database is connected." };
  const email = clean(fd.get("email")).toLowerCase();
  const name = clean(fd.get("name")).slice(0, 80);
  const pw = String(fd.get("password") ?? "");
  if (!EMAIL.test(email)) return { error: "Please enter a valid email address." };
  if (pw.length < 8) return { error: "Use a password of at least 8 characters." };
  if (await one("select 1 from users where email = $1", [email])) return { error: "There's already an account with that email. Try signing in." };
  const role = adminEmails().includes(email) ? "admin" : "member";
  const u = await one<{ id: number }>("insert into users (email, name, password_hash, role) values ($1, $2, $3, $4) returning id", [email, name, await hashPassword(pw), role]);
  if (fd.get("newsletter")) await subscribe(email, "signup");
  await startSession(u!.id);
  redirect(role === "admin" ? "/admin" : safeNext(clean(fd.get("next"))));
}

export async function signIn(_: FormState, fd: FormData): Promise<FormState> {
  if (!hasDb()) return { error: "Accounts aren't available until the database is connected." };
  const email = clean(fd.get("email")).toLowerCase();
  const pw = String(fd.get("password") ?? "");
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0] ?? "";
  const key = `${email}|${ip}`;
  if (tooManyAttempts(key)) return { error: "Too many attempts. Wait 15 minutes and try again." };
  const u = await one<{ id: number; password_hash: string; role: string }>("select id, password_hash, role from users where email = $1", [email]);
  if (!u || !(await verifyPassword(pw, u.password_hash))) return { error: "That email and password don't match." };
  clearAttempts(key);
  if (u.role !== "admin" && adminEmails().includes(email)) await q("update users set role = 'admin' where id = $1", [u.id]);
  await startSession(u.id);
  redirect(safeNext(clean(fd.get("next"))));
}

export async function signOut() {
  await endSession();
  redirect("/");
}

export async function joinNewsletter(_: FormState, fd: FormData): Promise<FormState> {
  const email = clean(fd.get("email")).toLowerCase();
  if (!EMAIL.test(email)) return { error: "Please enter a valid email address." };
  if (!hasDb()) return { error: "Sign-up isn't connected yet. Please try again soon." };
  await subscribe(email, clean(fd.get("source")) || "site");
  return { ok: true, message: "You're on the list. Look for the first email before the next round." };
}

export async function updateAccount(_: FormState, fd: FormData): Promise<FormState> {
  const u = await currentUser();
  if (!u) return { error: "Please sign in again." };
  const name = clean(fd.get("name")).slice(0, 80);
  await q("update users set name = $1 where id = $2", [name, u.id]);
  if (fd.get("newsletter")) await subscribe(u.email, "account");
  else await q("update subscribers set unsubscribed_at = now() where email = $1 and unsubscribed_at is null", [u.email]);
  return { ok: true, message: "Saved." };
}
