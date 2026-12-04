"use client";
import { useEffect, useState } from "react";

// Tip-off time in the visitor's own time zone. The server renders US Eastern time;
// the browser then switches it to local time (most of our readers are in the US anyway).
const fmt = (iso: string, tz?: string, withDay = true) =>
  new Date(iso).toLocaleString("en-US", { ...(withDay ? { weekday: "short", month: "short", day: "numeric" } : {}), hour: "numeric", minute: "2-digit", timeZone: tz, timeZoneName: "short" });

export default function LocalTime({ iso, day = true }: { iso: string; day?: boolean }) {
  const [text, setText] = useState(() => fmt(iso, "America/New_York", day));
  useEffect(() => setText(fmt(iso, undefined, day)), [iso, day]);
  return <time dateTime={iso} suppressHydrationWarning>{text}</time>;
}
