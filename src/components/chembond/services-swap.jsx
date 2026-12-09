"use client";

import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { BrandMark } from "./primitives";

const SERVICE_CARD_PALETTE = [
  { paper: "#e3f4fc", ink: "#123650", mute: "#31586f", accent: "#1879a9", rule: "#b6d7e7" },
  { paper: "#cceafa", ink: "#123650", mute: "#31586f", accent: "#1474a5", rule: "#9ecce2" },
  { paper: "#addcf2", ink: "#10334d", mute: "#2c536b", accent: "#126c9b", rule: "#85bbd5" },
  { paper: "#80c3e3", ink: "#0d2d45", mute: "#21475f", accent: "#075b89", rule: "#65a8cc" },
  { paper: "#579bc2", ink: "#ffffff", mute: "#e4f4fc", accent: "#d7f3ff", rule: "#8dc2dc" },
  { paper: "#397fa9", ink: "#ffffff", mute: "#e5f4fc", accent: "#d7f3ff", rule: "#78afd0" },
  { paper: "#245f88", ink: "#ffffff", mute: "#e3f1f9", accent: "#c8edff", rule: "#699bb9" },
  { paper: "#164566", ink: "#ffffff", mute: "#e2eef6", accent: "#bfe8ff", rule: "#5b88a3" },
];

export function ServicesSwap({ items, children }) {
  const trackRef = useRef(null);
  const [active, setActive] = useState(0);

  function goTo(index) {
    const track = trackRef.current;
    if (!track) return;
    const nextIndex = (index + items.length) % items.length;
    const card = track.children[nextIndex];
    if (!card) return;
    track.scrollTo({ left: Math.min(card.offsetLeft, track.scrollWidth - track.clientWidth), behavior: "smooth" });
    setActive(nextIndex);
  }

  function updateActive() {
    const track = trackRef.current;
    if (!track) return;
    const center = track.scrollLeft + track.clientWidth / 2;
    let closest = 0;
    let distance = Infinity;
    Array.from(track.children).forEach((card, index) => {
      const cardCenter = card.offsetLeft + card.offsetWidth / 2;
      const nextDistance = Math.abs(center - cardCenter);
      if (nextDistance < distance) {
        closest = index;
        distance = nextDistance;
      }
    });
    setActive(closest);
  }

  return (
    <div className="cnl-services-layout">
      <div className="cnl-services-copy">{children}</div>
      <div className="cnl-service-carousel-controls">
        <span aria-live="polite">{String(active + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")} · {items[active].title}</span>
        <div className="cnl-service-buttons">
          <button type="button" onClick={() => goTo(active - 1)} aria-label="Previous service"><ArrowLeft size={18} aria-hidden="true" /></button>
          <button type="button" onClick={() => goTo(active + 1)} aria-label="Next service"><ArrowRight size={18} aria-hidden="true" /></button>
        </div>
      </div>
      <div ref={trackRef} className="cnl-service-track" aria-label="Water treatment services" onScroll={updateActive}>
        {items.map((item, index) => {
          const tone = SERVICE_CARD_PALETTE[index % SERVICE_CARD_PALETTE.length];
          return (
            <article
              key={item.title}
              className="cnl-service-tile"
              style={{
                "--cnl-service-paper": tone.paper,
                "--cnl-card-ink": tone.ink,
                "--cnl-card-mute": tone.mute,
                "--cnl-card-soft": tone.rule,
                "--cnl-accent": tone.accent,
                "--cnl-service-rule": tone.rule,
                background: tone.paper,
                color: tone.ink,
              }}
            >
              <div className="cnl-service-tile-intro">
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
              <div className="cnl-service-scope">
                <div className="cnl-service-scope-heading"><span>What we cover</span></div>
                <ul>
                  {item.points.map((point, pointIndex) => (
                    <li key={point}>
                      <span className="cnl-service-point-num" aria-hidden="true">{String(pointIndex + 1).padStart(2, "0")}</span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="cnl-service-tile-foot">
                <span className="cnl-service-signature"><BrandMark size={19} /><span>ChemBond</span></span>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
