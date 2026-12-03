import type { MetadataRoute } from "next";
import { CLUBS } from "@/lib/clubs";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://hoopsabroad.com";
  const pages = ["", "/scores", "/standings", "/clubs", "/history", "/start-here", "/watch", "/rules", "/pipeline", "/about"];
  return [...pages.map((p) => ({ url: base + p })), ...CLUBS.map((c) => ({ url: `${base}/clubs/${c.slug}` }))];
}
