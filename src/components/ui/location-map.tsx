"use client";

import { useId } from "react";
import type { Marker } from "./cobe-globe";
import indiaOutline from "./map-data/india.json";
import delhiOutline from "./map-data/delhi.json";

export type MapView = "india" | "delhi";
export interface MapMarker extends Marker {
  labelOffset: [number, number];
}

interface LocationMapProps {
  markers: MapMarker[];
  selectedId: string;
  onSelect: (id: string) => void;
  view: MapView;
}

// An equirectangular projection, corrected for latitude. Geometry and markers
// share the same projection; only the labels are offset to keep them legible.
function project([lat, lon]: [number, number], view: MapView): [number, number] {
  return view === "india"
    ? [40 + (lon - 67) * 17.5, 16 + (37.5 - lat) * 19.2]
    : [55 + (lon - 76.85) * 590, 70 + (28.95 - lat) * 670];
}

function outlinePath(rings: number[][][], view: MapView) {
  return rings.map((ring) => ring.map(([lon, lat], index) => {
    const [x, y] = project([lat, lon], view);
    return `${index ? "L" : "M"}${x.toFixed(2)},${y.toFixed(2)}`;
  }).join("") + "Z").join("");
}

const INDIA_PATH = outlinePath(indiaOutline, "india");
const DELHI_PATH = outlinePath(delhiOutline, "delhi");

/** Flat regional adaptation of the globe's dotted surface and labelled markers. */
export function LocationMap({ markers, selectedId, onSelect, view }: LocationMapProps) {
  const id = useId().replace(/:/g, "");
  const path = view === "india" ? INDIA_PATH : DELHI_PATH;

  return (
    <div className={`cnl-location-map is-${view}`} role="group" aria-label={view === "india" ? "Project locations across India" : "Project locations in Delhi NCR"}>
      <svg viewBox="0 0 640 640" fill="none" aria-hidden="true" className="cnl-map-geography">
        <defs>
          <pattern id={`${id}-dots`} width="5" height="5" patternUnits="userSpaceOnUse">
            <circle cx="2.5" cy="2.5" r="0.85" fill="var(--cnl-faint)" opacity="0.6" />
          </pattern>
          <pattern id={`${id}-grid`} width="80" height="80" patternUnits="userSpaceOnUse">
            <path d="M80 0H0V80" className="cnl-map-grid-line" />
          </pattern>
        </defs>
        <rect width="640" height="640" fill={`url(#${id}-grid)`} />
        {view === "delhi" && <rect width="640" height="640" fill={`url(#${id}-dots)`} className="cnl-map-surroundings" />}
        <path d={path} className="cnl-map-land" />
        <path d={path} fill={`url(#${id}-dots)`} className="cnl-map-dots" />
        {view === "india" ? (
          <g className="cnl-map-geographic-labels">
            <text x="290" y="380" className="cnl-map-country">INDIA</text>
            <text x="105" y="470" transform="rotate(-65 105 470)">ARABIAN SEA</text>
            <text x="450" y="470" transform="rotate(-45 450 470)">BAY OF BENGAL</text>
          </g>
        ) : (
          <g className="cnl-map-geographic-labels">
            <text x="185" y="190" className="cnl-map-country">DELHI</text>
            <text x="110" y="445">HARYANA</text>
            <text x="490" y="150">UTTAR PRADESH</text>
          </g>
        )}
        {markers.map((marker) => {
          const [x, y] = project(marker.location, view);
          const [dx, dy] = marker.labelOffset;
          const active = marker.id === selectedId;
          return (
            <g key={marker.id} className={`cnl-map-point${active ? " is-active" : ""}`}>
              <path d={`M${x} ${y}L${x + dx * 0.55} ${y + dy}H${x + dx}`} className="cnl-map-leader" />
              <circle cx={x} cy={y} r="6" className="cnl-map-pin-outer" />
              <circle cx={x} cy={y} r="2.7" className="cnl-map-pin" />
            </g>
          );
        })}
      </svg>
      {markers.map((marker) => {
        const [x, y] = project(marker.location, view);
        return (
          <button
            type="button"
            key={`${view}-${marker.id}`}
            className="cnl-map-label"
            aria-pressed={marker.id === selectedId}
            onClick={() => onSelect(marker.id)}
            style={{ left: `${((x + marker.labelOffset[0]) / 640) * 100}%`, top: `${((y + marker.labelOffset[1]) / 640) * 100}%` }}
          >
            <span>{marker.label}</span>
          </button>
        );
      })}
    </div>
  );
}
