import type { Metadata, Viewport } from "next";
import CommandK from "@/components/CommandK";
import Footer from "@/components/Footer";
import { LiveRefresher } from "@/components/LiveParts";
import Motion from "@/components/Motion";
import TeamHighlight from "@/components/TeamHighlight";
import { autoSync } from "@/lib/euroleague";
import { hasDb } from "@/lib/db";
import Nav from "@/components/Nav";
import { currentUser } from "@/lib/auth";
import { allClubs } from "@/lib/league";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://hoopsabroad.com"),
  title: { default: "Hoops Abroad", template: "%s · Hoops Abroad" },
  description: "European basketball for American fans: EuroLeague results, standings, clubs, rosters, history and weekly updates.",
  icons: { icon: "/favicon.svg" },
  openGraph: { siteName: "Hoops Abroad", type: "website", url: "https://hoopsabroad.com", images: [{ url: "/img/og.jpg", width: 1200, height: 630 }] },
};

// Every page shows the signed-in state in the header, so pages render per request.
export const dynamic = "force-dynamic";

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#070b16", colorScheme: "dark" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  if (hasDb()) autoSync(); // refreshes scores, logos and rosters from the EuroLeague in the background
  const [user, clubs] = await Promise.all([currentUser(), allClubs().catch(() => [])]);
  const quick = clubs.map((c) => {
    const col = c.catalog ? (c.catalog.colors[0] === "#ffffff" ? c.catalog.colors[1] : c.catalog.colors[0]) : "#9aa3af";
    return { key: c.key, name: c.name, place: [c.city, c.country].filter(Boolean).join(", "), short: c.catalog?.short ?? (c.code ?? c.name.slice(0, 3)).toUpperCase(), color: col, crest: c.crest };
  });
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62.5..100,500..800&family=Inter:wght@400;500;600&display=swap" rel="stylesheet" />
        {/* Hide content that will animate in, before first paint. Falls back to showing everything if the script never runs. */}
        <script dangerouslySetInnerHTML={{ __html: "(function(d){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;d.classList.add('motion');setTimeout(function(){if(!window.__motion)d.classList.remove('motion')},2500)})(document.documentElement)" }} />
      </head>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <Nav user={user ? { name: user.name, role: user.role } : null} />
        <main id="main">{children}</main>
        <Footer />
        <CommandK clubs={quick} />
        <Motion />
        <LiveRefresher />
        <TeamHighlight />
      </body>
    </html>
  );
}
