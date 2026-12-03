import { geoMercator, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import type { FeatureCollection, Geometry } from "geojson";
import world from "world-atlas/countries-50m.json";
import type { Topology, GeometryCollection } from "topojson-specification";

type Pin = { key: string; name: string; lat: number; lon: number };

const topo = world as unknown as Topology<{ countries: GeometryCollection }>;
const countries = feature(topo, topo.objects.countries) as unknown as FeatureCollection<Geometry>;

// A small server-drawn map: country outlines and one dot per club.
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
  return (
    <svg className="map" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={f ? `Map showing ${f.name}` : "Map of EuroLeague clubs"}>
      <rect width={width} height={height} className="sea" />
      {countries.features.map((c, i) => { const d = path(c); return d ? <path key={i} d={d} className="land" /> : null; })}
      {pts.map((p) => {
        const xy = proj([p.lon, p.lat]);
        if (!xy) return null;
        const hot = p.key === focus;
        return (
          <a key={p.key} href={`/clubs/${p.key}`} aria-label={p.name}>
            <circle cx={xy[0]} cy={xy[1]} r={hot ? 9 : 5} className={hot ? "pin hot" : "pin"}><title>{p.name}</title></circle>
            {hot && <text x={xy[0] + 14} y={xy[1] + 5} className="pinlabel">{p.name}</text>}
          </a>
        );
      })}
    </svg>
  );
}
