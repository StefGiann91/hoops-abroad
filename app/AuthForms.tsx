"use client";
import Link from "next/link";
import { useActionState } from "react";
import { signIn, signUp, updateAccount, type FormState } from "./actions";

export function SignUpForm({ next }: { next: string }) {
  const [s, action, pending] = useActionState<FormState, FormData>(signUp, {});
  return (
    <form action={action}>
      <input type="hidden" name="next" value={next} />
      <div className="field"><label htmlFor="name">Name</label><input id="name" name="name" autoComplete="name" /></div>
      <div className="field"><label htmlFor="email">Email</label><input id="email" name="email" type="email" autoComplete="email" required /></div>
      <div className="field"><label htmlFor="password">Password</label><input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required /><small>At least 8 characters.</small></div>
      <label className="check"><input type="checkbox" name="newsletter" defaultChecked /> Send me the weekly email</label>
      {s.error && <p className="errmsg" role="alert">{s.error}</p>}
      <button className="btn" style={{ width: "100%" }} disabled={pending}>{pending ? "Creating account…" : "Create account"}</button>
      <p className="muted small">Already a member? <Link href={`/login?next=${encodeURIComponent(next)}`}>Sign in</Link></p>
    </form>
  );
}

export function SignInForm({ next }: { next: string }) {
  const [s, action, pending] = useActionState<FormState, FormData>(signIn, {});
  return (
    <form action={action}>
      <input type="hidden" name="next" value={next} />
      <div className="field"><label htmlFor="email">Email</label><input id="email" name="email" type="email" autoComplete="email" required /></div>
      <div className="field"><label htmlFor="password">Password</label><input id="password" name="password" type="password" autoComplete="current-password" required /></div>
      {s.error && <p className="errmsg" role="alert">{s.error}</p>}
      <button className="btn" style={{ width: "100%" }} disabled={pending}>{pending ? "Signing in…" : "Sign in"}</button>
      <p className="muted small">New here? <Link href={`/signup?next=${encodeURIComponent(next)}`}>Create a free account</Link></p>
    </form>
  );
}

export function AccountForm({ name, subscribed }: { name: string; subscribed: boolean }) {
  const [s, action, pending] = useActionState<FormState, FormData>(updateAccount, {});
  return (
    <form action={action}>
      <div className="field"><label htmlFor="name">Name</label><input id="name" name="name" defaultValue={name} autoComplete="name" /></div>
      <label className="check"><input type="checkbox" name="newsletter" defaultChecked={subscribed} /> Send me the weekly email</label>
      {s.error && <p className="errmsg" role="alert">{s.error}</p>}
      {s.ok && <p className="okmsg" role="status">{s.message}</p>}
      <button className="btn" disabled={pending}>{pending ? "Saving…" : "Save"}</button>
    </form>
  );
}
