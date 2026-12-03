import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import NewsletterForm from "@/components/NewsletterForm";
import { postBySlug, postFiles } from "@/lib/league";
import { renderText } from "@/lib/markdown";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = await postBySlug((await params).slug);
  return p ? { title: p.title, description: p.summary || undefined } : {};
}

const size = (n: number) => (n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

export default async function UpdatePage({ params }: { params: Promise<{ slug: string }> }) {
  const p = await postBySlug((await params).slug);
  if (!p) notFound();
  const files = await postFiles(p.id);
  const images = files.filter((f) => f.mime.startsWith("image/"));
  const docs = files.filter((f) => !f.mime.startsWith("image/"));
  return (
    <>
      <header className="pagehead"><div className="wrap">
        <Link href="/updates" className="back">← All updates</Link>
        {p.round && <p className="kicker">{p.round}</p>}
        <h1>{p.title}</h1>
        {p.summary && <p className="lede">{p.summary}</p>}
        <p className="muted small">{new Date(p.published_at ?? p.created_at).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</p>
      </div></header>
      <section className="band"><div className="wrap">
        <article className="prose" dangerouslySetInnerHTML={{ __html: renderText(p.body) }} />
        {images.length > 0 && (
          // eslint-disable-next-line @next/next/no-img-element
          <div className="gallery">{images.map((f) => <a key={f.id} href={`/files/${f.id}`}><img src={`/files/${f.id}`} alt={f.name} loading="lazy" /></a>)}</div>
        )}
        {docs.length > 0 && (
          <div className="attach prose"><h3 className="h3">Files</h3>{docs.map((f) => <a key={f.id} href={`/files/${f.id}`}><span>{f.name}</span><span className="muted small">{size(f.size)}</span></a>)}</div>
        )}
        <div className="card" style={{ marginTop: 40, maxWidth: 720 }}>
          <h2 className="h3">Get the next update by email</h2>
          <NewsletterForm source="post" />
        </div>
      </div></section>
    </>
  );
}
