import { geoMercator, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import type { FeatureCollection, Geometry } from "geojson";
import world from "world-atlas/countries-50m.json";
import type { Topology, GeometryCollection } from "topojson-specification";

type Pin = { key: string; name: string; lat: number; lon: number; crest?: string | null };

const topo = world as unknown as Topology<{ countries: GeometryCollection }>;
const countries = feature(topo, topo.objects.countries) as unknown as FeatureCollection<Geometry>;

// A small server-drawn map: country outlines and one marker per club (its crest on the
// overview map, a dot on a club's own page).
export default function ClubMap({ pins, focus, width = 640, height = 420 }: { pins: Pin[]; focus?: string; width?: number; height?: number }) {
  const pts = pins.filter((p) => Number.isFinite(p.lat) && Number.isFinite(p.lon));
  if (!pts.length) return null;
  const f = pts.find((p) => p.key === focus);
  const pad = f ? 7 : 2.5;
  const lons = f ? [f.lon] : pts.map((p) => p.lon), lats = f ? [f.lat] : pts.map((p) => p.lat);
  const box = {
    type: "Feature" as const, properties: {},
    geometry: { type: "MultiPoint" as const, coordinates: [[Math.min(...lons) - pad, Math.min(...lats) - pad], [Math.max(...lons) + pad, Math.max(...lats) + pad]] },
  };
  const proj = geoMercator().fitExtent([[16, 16], [width - 16, height - 16]], box).clipExtent([[0, 0], [width, height]]);
  const path = geoPath(proj);
  // Clubs from the same city (three in Istanbul, two each in Athens, Belgrade and
  // Tel Aviv) would sit on top of each other, so overlapping markers are nudged apart,
  // with a thin line back to the real spot.
  const size = f ? 9 : 15; // marker radius
  const placed = layout(pts.map((p) => ({ p, xy: proj([p.lon, p.lat]) })).filter((x): x is { p: Pin; xy: [number, number] } => !!x.xy), size * 2 + 4);
  return (
    <svg className="map" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={f ? `Map showing ${f.name}` : "Map of EuroLeague clubs"}>
      <rect width={width} height={height} className="sea" />
      {countries.features.map((c, i) => { const d = path(c); return d ? <path key={i} d={d} className="land" /> : null; })}
      {placed.filter((m) => m.moved).map(({ p, xy, at }) => (
        <g key={`l-${p.key}`} className="leader"><line x1={xy[0]} y1={xy[1]} x2={at[0]} y2={at[1]} /><circle cx={xy[0]} cy={xy[1]} r={2.5} /></g>
      ))}
      {placed.map(({ p, at }) => {
        const hot = p.key === focus;
        const r = hot ? size + 3 : size;
        return (
          <a key={p.key} href={`/clubs/${p.key}`} aria-label={p.name} className={hot ? "mpin hot" : "mpin"}>
            <title>{p.name}</title>
            {p.crest && !f ? (
              <>
                <circle cx={at[0]} cy={at[1]} r={r} className="plate" />
                <image href={p.crest} x={at[0] - r * 0.72} y={at[1] - r * 0.72} width={r * 1.44} height={r * 1.44} preserveAspectRatio="xMidYMid meet" />
              </>
            ) : <circle cx={at[0]} cy={at[1]} r={hot ? 9 : 5} className={hot ? "pin hot" : "pin"} />}
            {hot && <text x={at[0] + 14} y={at[1] + 5} className="pinlabel">{p.name}</text>}
          </a>
        );
      })}
    </svg>
  );
}

type Placed = { p: Pin; xy: [number, number]; at: [number, number]; moved: boolean };
// Nudges overlapping markers apart until none overlap, while a gentle pull keeps each one
// as close as possible to its real city.
function layout(items: { p: Pin; xy: [number, number] }[], gap: number): Placed[] {
  const at = items.map((it, i) => {
    // Clubs at (almost) the same point start slightly apart so they can separate.
    const twin = items.findIndex((o) => Math.hypot(o.xy[0] - it.xy[0], o.xy[1] - it.xy[1]) < 1);
    const a = twin === i ? 0 : (i * 2.4);
    return [it.xy[0] + Math.cos(a) * (twin === i ? 0 : 2), it.xy[1] + Math.sin(a) * (twin === i ? 0 : 2)];
  });
  for (let step = 0; step < 300; step++) {
    let clash = false;
    for (let i = 0; i < at.length; i++) for (let j = i + 1; j < at.length; j++) {
      const dx = at[j][0] - at[i][0], dy = at[j][1] - at[i][1];
      const d = Math.hypot(dx, dy) || 0.01;
      if (d >= gap) continue;
      clash = true;
      const push = (gap - d) / 2 + 0.2, ux = dx / d, uy = dy / d;
      at[i][0] -= ux * push; at[i][1] -= uy * push; at[j][0] += ux * push; at[j][1] += uy * push;
    }
    for (let i = 0; i < at.length; i++) { at[i][0] += (items[i].xy[0] - at[i][0]) * 0.03; at[i][1] += (items[i].xy[1] - at[i][1]) * 0.03; }
    if (!clash && step > 20) break;
  }
  return items.map((it, i) => ({ ...it, at: [at[i][0], at[i][1]] as [number, number], moved: Math.hypot(at[i][0] - it.xy[0], at[i][1] - it.xy[1]) > 4 }));
}
