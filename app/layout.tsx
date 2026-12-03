import type { Metadata, Viewport } from "next";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://hoopsabroad.com"),
  title: { default: "Hoops Abroad", template: "%s · Hoops Abroad" },
  description: "European basketball for American fans: EuroLeague scores, standings, clubs, history and the next NBA stars.",
  icons: { icon: "/favicon.svg" },
  openGraph: { siteName: "Hoops Abroad", type: "website", url: "https://hoopsabroad.com" },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#e8591a" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;800&family=Barlow:wght@400;500;600&display=swap" rel="stylesheet" />
      </head>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <Nav />
        <main id="main">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
