import type { Metadata, Viewport } from "next";
import Footer from "@/components/Footer";
import Nav from "@/components/Nav";
import { currentUser } from "@/lib/auth";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://hoopsabroad.com"),
  title: { default: "Hoops Abroad", template: "%s · Hoops Abroad" },
  description: "European basketball for American fans: EuroLeague results, standings, clubs, rosters, history and weekly updates.",
  icons: { icon: "/favicon.svg" },
  openGraph: { siteName: "Hoops Abroad", type: "website", url: "https://hoopsabroad.com", images: [{ url: "/img/og.jpg", width: 2688, height: 1520 }] },
};

// Every page shows the signed-in state in the header, so pages render per request.
export const dynamic = "force-dynamic";

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#0b0d10", colorScheme: "dark" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await currentUser();
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62.5..100,500..800&family=Inter:wght@400;500;600&display=swap" rel="stylesheet" />
      </head>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <Nav user={user ? { name: user.name, role: user.role } : null} />
        <main id="main">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
