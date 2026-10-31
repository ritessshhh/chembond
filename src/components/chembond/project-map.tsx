"use client";

import { useState, type ReactNode } from "react";
import { ArrowDownRight, ArrowLeft, ArrowRight, ChevronDown } from "lucide-react";
import { LocationMap, type MapMarker, type MapView } from "@/components/ui/location-map";

interface Project {
  name: string;
  place: string;
  locationIds: string[];
}

interface ProjectLocation extends MapMarker {
  region: string;
  locationIds: string[];
}

// City centres, not individual facility coordinates. Moser Baer spans two cities.
const NCR_LOCATIONS: ProjectLocation[] = [
  { id: "delhi", label: "New Delhi", location: [28.6139, 77.209], labelOffset: [-66, -54], region: "Delhi", locationIds: ["delhi"] },
  { id: "ghaziabad", label: "Ghaziabad", location: [28.6692, 77.4538], labelOffset: [68, -32], region: "Uttar Pradesh", locationIds: ["ghaziabad"] },
  { id: "noida", label: "Noida", location: [28.5355, 77.391], labelOffset: [-48, 45], region: "Uttar Pradesh", locationIds: ["noida"] },
  { id: "greater-noida", label: "Greater Noida", location: [28.4744, 77.504], labelOffset: [64, 45], region: "Uttar Pradesh", locationIds: ["greater-noida"] },
];

const INDIA_LOCATIONS: ProjectLocation[] = [
  { id: "delhi-ncr", label: "Delhi NCR", location: [28.6139, 77.209], labelOffset: [196, 65], region: "Delhi & Uttar Pradesh", locationIds: NCR_LOCATIONS.map(({ id }) => id) },
  { id: "chandigarh", label: "Chandigarh", location: [30.7333, 76.7794], labelOffset: [-65, -78], region: "Chandigarh", locationIds: ["chandigarh"] },
  { id: "pantnagar", label: "Pantnagar", location: [29.0229, 79.4908], labelOffset: [113, -44], region: "Uttarakhand", locationIds: ["pantnagar"] },
  { id: "renukoot", label: "Renukoot", location: [24.2167, 83.0333], labelOffset: [100, 112], region: "Uttar Pradesh", locationIds: ["renukoot"] },
  { id: "bawal", label: "Bawal", location: [28.0833, 76.5833], labelOffset: [-90, 85], region: "Haryana", locationIds: ["bawal"] },
  { id: "bhiwani", label: "Bhiwani", location: [28.793, 76.1397], labelOffset: [-110, -10], region: "Haryana", locationIds: ["bhiwani"] },
];

export function ProjectMap({ projects, children }: { projects: Project[]; children: ReactNode }) {
  const [view, setView] = useState<MapView>("india");
  const [selectedId, setSelectedId] = useState("delhi-ncr");
  const locations = view === "india" ? INDIA_LOCATIONS : NCR_LOCATIONS;
  const selected = locations.find(({ id }) => id === selectedId) ?? locations[0];
  const selectedIndex = locations.indexOf(selected);
  const selectedProjects = projects.filter((project) =>
    project.locationIds.some((id) => selected.locationIds.includes(id)),
  );
  const locationCount = new Set(projects.flatMap(({ locationIds }) => locationIds)).size;

  function changeView(next: MapView) {
    setView(next);
    setSelectedId(next === "india" ? "delhi-ncr" : "delhi");
  }

  function step(direction: number) {
    setSelectedId(locations[(selectedIndex + direction + locations.length) % locations.length].id);
  }

  return (
    <div className="cnl-project-map">
      <div className="cnl-project-copy">
        {children}
        <div className="cnl-map-totals">
          <span><b>{String(projects.length).padStart(2, "0")}</b> featured projects</span>
          <span><b>{String(locationCount).padStart(2, "0")}</b> locations</span>
        </div>
      </div>
      <div className="cnl-map-panel">
        <div className="cnl-map-toolbar">
          <div className="cnl-map-switch" role="group" aria-label="Map area">
            <button type="button" aria-pressed={view === "india"} onClick={() => changeView("india")}>India</button>
            <button type="button" aria-pressed={view === "delhi"} onClick={() => changeView("delhi")}>Delhi NCR</button>
          </div>
          <span className="cnl-map-north" aria-label="North is up">↑ N</span>
        </div>
        <div className="cnl-map-content">
          <div className="cnl-location-card" aria-label="Selected project location">
            <div className="cnl-location-card-top">
              <div className="cnl-location-heading" aria-live="polite">
                <label className="cnl-location-picker">
                  <span className="cnl-sr">Project location</span>
                <select aria-label="Project location" value={selected.id} onChange={(event) => setSelectedId(event.target.value)}>
                    {locations.map((location) => <option key={location.id} value={location.id}>{location.label}</option>)}
                  </select>
                  <ChevronDown size={15} aria-hidden="true" />
                </label>
                <p>{selected.region} · {selectedProjects.length} {selectedProjects.length === 1 ? "project" : "projects"}</p>
              </div>
            </div>
            <div aria-live="polite" aria-atomic="true" className="cnl-location-detail">
              <ul>
                {selectedProjects.map((project) => (
                  <li key={project.name}><b>{project.name}</b><span>{project.place}</span></li>
                ))}
              </ul>
            </div>
            {selected.id === "delhi-ncr" && (
              <button type="button" className="cnl-map-explore" onClick={() => changeView("delhi")}>
                Explore Delhi NCR <ArrowDownRight size={15} aria-hidden="true" />
              </button>
            )}
            <div className="cnl-location-nav">
              <button type="button" aria-label="Previous location" onClick={() => step(-1)}><ArrowLeft size={15} aria-hidden="true" /></button>
              <span>{selectedIndex + 1} / {locations.length}</span>
              <button type="button" aria-label="Next location" onClick={() => step(1)}><ArrowRight size={15} aria-hidden="true" /></button>
            </div>
          </div>
          <LocationMap markers={locations} selectedId={selected.id} onSelect={setSelectedId} view={view} />
        </div>
        <div className="cnl-map-caption">
          <span><i aria-hidden="true" /> Select a location to explore</span>
          <span>City-level locations · <a href="/maps/LICENSE.txt" target="_blank" rel="noreferrer">Map credits</a></span>
        </div>
      </div>
    </div>
  );
}
