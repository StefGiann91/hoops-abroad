"use client";
import { useActionState } from "react";
import { joinNewsletter, type FormState } from "@/app/actions";

export default function NewsletterForm({ source = "site" }: { source?: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(joinNewsletter, {});
  if (state.ok) return <p className="okmsg" role="status">{state.message}</p>;
  return (
    <form action={action} className="inline-form">
      <input type="hidden" name="source" value={source} />
      <label htmlFor={`nl-${source}`} className="sr">Email address</label>
      <input id={`nl-${source}`} name="email" type="email" placeholder="you@example.com" autoComplete="email" required />
      <button className="btn" type="submit" disabled={pending}>{pending ? "Adding…" : "Subscribe"}</button>
      {state.error && <p className="errmsg" role="alert">{state.error}</p>}
    </form>
  );
}
