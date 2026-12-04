import { createHash, randomBytes, scrypt as _scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { hasDb, one, q } from "./db";

const scrypt = promisify(_scrypt) as (pw: string, salt: Buffer, len: number) => Promise<Buffer>;
const COOKIE = "ha_session";
const DAYS = 30;

export type User = { id: number; email: string; name: string; role: "member" | "admin" };

export async function hashPassword(pw: string) {
  const salt = randomBytes(16);
  const key = await scrypt(pw, salt, 64);
  return `scrypt$${salt.toString("base64")}$${key.toString("base64")}`;
}

export async function verifyPassword(pw: string, stored: string) {
  const [kind, s, k] = stored.split("$");
  if (kind !== "scrypt" || !s || !k) return false;
  const want = Buffer.from(k, "base64");
  const got = await scrypt(pw, Buffer.from(s, "base64"), want.length);
  return got.length === want.length && timingSafeEqual(got, want);
}

const sha = (t: string) => createHash("sha256").update(t).digest("hex");

export function adminEmails() {
  // ADMIN_EMAIL (without the s) is accepted too, since it is an easy slip when typing the setting.
  return `${process.env.ADMIN_EMAILS || ""},${process.env.ADMIN_EMAIL || ""}`.split(/[,;\s]+/).map((e) => e.trim().toLowerCase()).filter(Boolean);
}

export async function startSession(userId: number) {
  const token = randomBytes(32).toString("base64url");
  const expires = new Date(Date.now() + DAYS * 864e5);
  await q("insert into sessions (token_hash, user_id, expires_at) values ($1, $2, $3)", [sha(token), userId, expires]);
  await q("delete from sessions where expires_at < now()");
  (await cookies()).set(COOKIE, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", expires });
}

export async function endSession() {
  const jar = await cookies();
  const t = jar.get(COOKIE)?.value;
  if (t && hasDb()) await q("delete from sessions where token_hash = $1", [sha(t)]);
  jar.delete(COOKIE);
}

export async function currentUser(): Promise<User | null> {
  if (!hasDb()) return null;
  const t = (await cookies()).get(COOKIE)?.value;
  if (!t) return null;
  try {
    const u = await one<User>(
      "select u.id, u.email, u.name, u.role from sessions s join users u on u.id = s.user_id where s.token_hash = $1 and s.expires_at > now()",
      [sha(t)],
    );
    if (!u) return null;
    // Team access follows the server's team list straight away: no need to sign out and in again.
    if (u.role !== "admin" && adminEmails().includes(u.email.toLowerCase())) {
      await q("update users set role = 'admin' where id = $1", [u.id]);
      u.role = "admin";
    }
    return u;
  } catch {
    return null;
  }
}

export async function requireUser(next = "/account") {
  const u = await currentUser();
  if (!u) redirect(`/login?next=${encodeURIComponent(next)}`);
  return u;
}

export async function requireAdmin(next = "/admin") {
  const u = await requireUser(next);
  if (u.role !== "admin") redirect("/account?denied=1");
  return u;
}

// Simple in-memory limiter for sign-in attempts (per server process).
const attempts = new Map<string, { n: number; until: number }>();
export function tooManyAttempts(key: string) {
  const now = Date.now();
  const a = attempts.get(key);
  if (!a || a.until < now) { attempts.set(key, { n: 1, until: now + 15 * 60e3 }); return false; }
  a.n++;
  return a.n > 10;
}
export function clearAttempts(key: string) { attempts.delete(key); }
