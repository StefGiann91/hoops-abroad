import { q } from "@/lib/db";

export default async function Subscribers() {
  const rows = await q<{ email: string; source: string; created_at: Date; unsubscribed_at: Date | null }>("select email, source, created_at, unsubscribed_at from subscribers order by created_at desc limit 500");
  const active = rows.filter((r) => !r.unsubscribed_at).length;
  return (
    <>
      <div className="headrow"><h1 className="h2">Subscribers</h1><a className="btn" href="/admin/subscribers.csv">Download CSV</a></div>
      <p className="muted">{active} active. The CSV imports into Mailchimp, Beehiiv, Substack or Resend when you&apos;re ready to send.</p>
      {rows.length ? (
        <div className="scroll"><table className="table">
          <thead><tr><th>Email</th><th>Joined from</th><th>Date</th><th>Status</th></tr></thead>
          <tbody>{rows.map((r) => <tr key={r.email}><td>{r.email}</td><td className="muted">{r.source}</td><td className="muted">{r.created_at.toLocaleDateString("en-US")}</td><td>{r.unsubscribed_at ? <span className="muted">Unsubscribed</span> : "Active"}</td></tr>)}</tbody>
        </table></div>
      ) : <p className="muted">No subscribers yet.</p>}
    </>
  );
}
