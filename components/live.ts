"use client";
import { useSyncExternalStore } from "react";
import type { LiveGame, LiveReport } from "@/lib/live";

// One poller for the whole page, shared by every score on it. It asks /api/live every
// 30 seconds while games are on, sleeps until the next tip-off otherwise, and pauses
// while the tab is hidden. When a game it was showing ends, it fires "live-final" so the
// page can refresh its standings and results.

const LIVE_MS = 30_000;
const IDLE_MAX_MS = 10 * 60_000;

let games = new Map<number, LiveGame>();
let liveList: LiveGame[] = [];
const NONE: LiveGame[] = [];
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setTimeout> | null = null;
let started = false;
let inFlight = false;

function schedule(ms: number) {
  if (timer) clearTimeout(timer);
  timer = setTimeout(poll, ms);
}

async function poll() {
  if (document.hidden || inFlight) return;
  inFlight = true;
  try {
    const res = await fetch("/api/live", { cache: "no-store" });
    const r: LiveReport = await res.json();
    const nextMap = new Map(r.games.map((g) => [g.id, g]));
    let ended = false;
    for (const [id, old] of games) {
      const now = nextMap.get(id);
      if (old.state === "live" && (!now || now.state === "final")) ended = true;
    }
    for (const g of r.games) if (g.state === "final" && games.get(g.id)?.state !== "final") ended = true;
    // Keep a finished game on screen as "Final" until the page refreshes with the saved score.
    for (const [id, old] of games) if (!nextMap.has(id) && old.state !== "pre") nextMap.set(id, { ...old, state: "final", label: "Final" });
    games = nextMap;
    liveList = [...nextMap.values()].filter((g) => g.state === "live");
    listeners.forEach((l) => l());
    if (ended) window.dispatchEvent(new Event("live-final"));
    if (r.games.length) schedule(LIVE_MS);
    else if (r.next) schedule(Math.min(IDLE_MAX_MS, Math.max(LIVE_MS, Date.parse(r.next) - Date.now() - 10 * 60_000)));
    else schedule(IDLE_MAX_MS);
  } catch {
    schedule(LIVE_MS * 2);
  } finally {
    inFlight = false;
  }
}

function start() {
  if (started || typeof window === "undefined") return;
  started = true;
  document.addEventListener("visibilitychange", () => { if (!document.hidden) poll(); });
  poll();
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  start();
  return () => { listeners.delete(fn); };
}

export function useLive(id: number | null | undefined): LiveGame | undefined {
  return useSyncExternalStore(subscribe, () => (id == null ? undefined : games.get(id)), () => undefined);
}

// Every game in progress right now (for the arena's live mode).
export function useLiveGames(): LiveGame[] {
  return useSyncExternalStore(subscribe, () => liveList, () => NONE);
}
