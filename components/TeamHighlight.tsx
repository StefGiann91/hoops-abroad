"use client";
import { useEffect } from "react";

// Remembers the visitor's team (picked on the home page) and highlights it everywhere:
// standings rows, score cards and club cards carry data-code="MAD" etc.
export const TEAM_KEY = "ha-team";
export type SavedTeam = { key: string; code: string | null; color: string };

export function readTeam(): SavedTeam | null {
  try { const v = localStorage.getItem(TEAM_KEY); return v ? JSON.parse(v) : null; } catch { return null; }
}
export function saveTeam(t: SavedTeam | null) {
  try { if (t) localStorage.setItem(TEAM_KEY, JSON.stringify(t)); else localStorage.removeItem(TEAM_KEY); } catch {}
  dispatchEvent(new Event("team-change"));
}

export default function TeamHighlight() {
  useEffect(() => {
    const apply = () => {
      const t = readTeam();
      let el = document.getElementById("team-style");
      if (!el) { el = document.createElement("style"); el.id = "team-style"; document.head.appendChild(el); }
      const code = t?.code?.replace(/[^A-Z0-9]/gi, "");
      el.textContent = t && code ? `:root{--team:${/^#[0-9a-f]{3,8}$/i.test(t.color) ? t.color : "#3d7bff"}}[data-code="${code}"]{--mine:1}` : "";
      document.documentElement.toggleAttribute("data-has-team", !!code);
    };
    apply();
    addEventListener("team-change", apply);
    addEventListener("storage", apply);
    return () => { removeEventListener("team-change", apply); removeEventListener("storage", apply); };
  }, []);
  return null;
}
