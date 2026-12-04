import { permanentRedirect } from "next/navigation";

export default async function UpdatePage({ params }: { params: Promise<{ slug: string }> }) {
  permanentRedirect(`/blog/${encodeURIComponent((await params).slug)}`);
}
