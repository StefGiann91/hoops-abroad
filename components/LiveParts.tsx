"use client";
import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useLive } from "./live";

// Small client pieces that turn a server-rendered score card live while its game is on.

export function GameCard({ id, className, children }: { id: number; className: string; children: ReactNode }) {
  const g = useLive(id);
  const cls = g?.state === "live" ? `${className.replace(" soon", "")} live` : g?.state === "final" ? className.replace(" soon", "") : className;
  return <article className={cls} data-game={id}>{children}</article>;
}

export function LiveLabel({ id, children }: { id: number; children: ReactNode }) {
  const g = useLive(id);
  if (g?.state === "live") return <span className="livetag"><i />Live<em>{g.label}</em></span>;
  if (g?.state === "final") return <span>Final</span>;
  if (g?.state === "pre" && g.label) return <span>{g.label}</span>;
  return <>{children}</>;
}

export function LiveScore({ id, side, children }: { id: number; side: "home" | "away"; children: ReactNode }) {
  const g = useLive(id);
  const v = g && g.state !== "pre" ? g[side] : null;
  if (v == null) return <>{children}</>;
  // A new key replays the flash animation each time the score changes.
  return <b key={v} className="tick">{v}</b>;
}

// Refreshes the page's server data (standings, results) when a game it was showing ends.
export function LiveRefresher() {
  const router = useRouter();
  useEffect(() => {
    const on = () => setTimeout(() => router.refresh(), 1500);
    window.addEventListener("live-final", on);
    return () => window.removeEventListener("live-final", on);
  }, [router]);
  return null;
}
