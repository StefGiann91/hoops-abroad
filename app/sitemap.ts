import type { MetadataRoute } from "next";
import { CLUBS } from "@/lib/clubs";
import { publishedPosts } from "@/lib/league";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = "https://hoopsabroad.com";
  const pages = ["", "/scores", "/standings", "/clubs", "/blog", "/history", "/start-here", "/watch", "/rules", "/pipeline", "/about"];
  const posts = await publishedPosts(500);
  return [
    ...pages.map((p) => ({ url: base + p })),
    ...CLUBS.map((c) => ({ url: `${base}/clubs/${c.slug}` })),
    ...posts.map((p) => ({ url: `${base}/blog/${p.slug}`, lastModified: new Date(p.published_at ?? p.created_at) })),
  ];
}
