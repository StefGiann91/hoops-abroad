"use client";
import { useEffect, useState } from "react";
import { readTeam, saveTeam, type SavedTeam } from "./TeamHighlight";

export default function MakeMine({ team }: { team: SavedTeam }) {
  const [mine, setMine] = useState(false);
  useEffect(() => { setMine(readTeam()?.key === team.key); }, [team.key]);
  return (
    <button type="button" className={mine ? "btn small mineon" : "btn ghost small"} aria-pressed={mine}
      onClick={() => { saveTeam(mine ? null : team); setMine(!mine); }}>
      {mine ? "★ My team" : "☆ Make this my team"}
    </button>
  );
}
