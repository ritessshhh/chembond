"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Pause, Play } from "lucide-react";
import CardSwap, { Card } from "@/components/ui/card-swap";
import { BrandMark } from "./primitives";

export function ServicesSwap({ items, children, reduced }) {
  const swapRef = useRef(null);
  const deckRef = useRef(null);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [cardWidth, setCardWidth] = useState(490);
  const compact = cardWidth < 400;

  useEffect(() => {
    const element = deckRef.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      setCardWidth(Math.max(240, Math.min(490, Math.round(entry.contentRect.width - 44))));
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const cards = useMemo(() => items.map((item, index) => (
    <Card key={item.title} className="cnl-service-tile" style={{ background: "var(--cnl-service-paper)", color: "var(--cnl-card-ink)" }}>
      <div className="cnl-service-tile-intro">
        <h3>{item.title}</h3>
        <p>{item.text}</p>
      </div>
      <div className="cnl-service-scope">
        <div className="cnl-service-scope-heading"><span>What we cover</span><span aria-hidden="true">↘</span></div>
        <ul>
          {item.points.map((point, pointIndex) => <li key={point}><span className="cnl-service-point-num" aria-hidden="true">{String(pointIndex + 1).padStart(2, "0")}</span><span>{point}</span></li>)}
        </ul>
      </div>
      <div className="cnl-service-tile-foot">
        <span className="cnl-service-signature"><BrandMark size={19} /><span>ChemBond</span></span>
        <span className="cnl-service-card-progress" aria-hidden="true">{items.map((_, position) => <i key={position} className={position === index ? "is-current" : ""} />)}</span>
      </div>
    </Card>
  )), [items]);

  function navigate(direction) {
    setPaused(true);
    swapRef.current?.[direction]();
  }

  return (
    <div className="cnl-services-layout">
      <div className="cnl-services-copy">
        {children}
        <div className="cnl-services-controls">
          <div className="cnl-service-current" aria-live="polite" aria-atomic="true">
            <span>{String(active + 1).padStart(2, "0")} <i>/ {String(items.length).padStart(2, "0")}</i></span>
            <b>{items[active].title}</b>
          </div>
          <div className="cnl-service-buttons">
            <button type="button" onClick={() => navigate("prev")} aria-label="Previous service"><ArrowLeft size={18} aria-hidden="true" /></button>
            {!reduced && <button type="button" className="cnl-service-play" onClick={() => setPaused((value) => !value)} aria-label={paused ? "Resume service slideshow" : "Pause service slideshow"}>{paused ? <Play size={14} aria-hidden="true" /> : <Pause size={14} aria-hidden="true" />}</button>}
            <button type="button" onClick={() => navigate("next")} aria-label="Next service"><ArrowRight size={18} aria-hidden="true" /></button>
          </div>
        </div>
        <p className="cnl-services-hint">Drag the cards or use the arrows to explore.</p>
      </div>
      <div className="cnl-service-deck" ref={deckRef} onPointerDown={() => setPaused(true)}>
        <CardSwap
          ref={swapRef}
          className="cnl-service-swap"
          width={cardWidth}
          height={cardWidth < 280 ? 600 : 540}
          cardDistance={compact ? 10 : 38}
          verticalDistance={compact ? 24 : 46}
          depth={65}
          skewAmount={compact ? 1.5 : 3}
          visibleCards={3}
          delay={6500}
          autoplay={!paused && !reduced}
          bounce={0.18}
          parallax={0.12}
          hoverSpread={0.08}
          dim={0.3}
          cardRadius={16}
          theme="light"
          onChange={setActive}
          ariaLabel="Water treatment services"
        >
          {cards}
        </CardSwap>
      </div>
    </div>
  );
}
