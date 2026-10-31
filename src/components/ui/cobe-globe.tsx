"use client";

import { useCallback, useEffect, useId, useRef, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";
import createGlobe from "cobe";

export interface Marker {
  id: string;
  location: [number, number];
  label: string;
}

export interface Arc {
  id: string;
  from: [number, number];
  to: [number, number];
  label?: string;
}

export interface GlobeProps {
  markers?: Marker[];
  arcs?: Arc[];
  className?: string;
  markerColor?: [number, number, number];
  baseColor?: [number, number, number];
  arcColor?: [number, number, number];
  glowColor?: [number, number, number];
  dark?: number;
  mapBrightness?: number;
  markerSize?: number;
  markerElevation?: number;
  arcWidth?: number;
  arcHeight?: number;
  speed?: number;
  theta?: number;
  diffuse?: number;
  mapSamples?: number;
}

const EMPTY_MARKERS: Marker[] = [];
const EMPTY_ARCS: Arc[] = [];
const BLUE: [number, number, number] = [0.3, 0.45, 0.85];
const WHITE: [number, number, number] = [1, 1, 1];
const GLOW: [number, number, number] = [0.94, 0.93, 0.91];

/** The reusable COBE reference. The projects section uses LocationMap's flat adaptation. */
export function Globe({
  markers = EMPTY_MARKERS, arcs = EMPTY_ARCS, className = "",
  markerColor = BLUE, baseColor = WHITE, arcColor = BLUE, glowColor = GLOW,
  dark = 0, mapBrightness = 10, markerSize = 0.025, markerElevation = 0.01,
  arcWidth = 0.5, arcHeight = 0.25, speed = 0.003, theta = 0.2,
  diffuse = 1.5, mapSamples = 16000,
}: GlobeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointer = useRef<{ x: number; y: number; t: number } | null>(null);
  const offset = useRef({ phi: 0, theta: 0 });
  const velocity = useRef({ phi: 0, theta: 0 });
  const scope = useId().replace(/[^a-zA-Z0-9_-]/g, "");

  const handlePointerDown = useCallback((event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!event.isPrimary || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    event.currentTarget.style.cursor = "grabbing";
    pointer.current = { x: event.clientX, y: event.clientY, t: performance.now() };
    velocity.current = { phi: 0, theta: 0 };
  }, []);

  const handlePointerMove = useCallback((event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!pointer.current || !event.isPrimary) return;
    const now = performance.now();
    const dx = event.clientX - pointer.current.x;
    const dy = event.clientY - pointer.current.y;
    const dt = Math.max(now - pointer.current.t, 1);
    offset.current.phi += dx / 300;
    offset.current.theta = Math.max(-0.4, Math.min(0.4, offset.current.theta + dy / 1000));
    velocity.current = {
      phi: Math.max(-0.15, Math.min(0.15, (dx / dt) * 0.3)),
      theta: Math.max(-0.15, Math.min(0.15, (dy / dt) * 0.08)),
    };
    pointer.current = { x: event.clientX, y: event.clientY, t: now };
  }, []);

  const handlePointerUp = useCallback(() => {
    pointer.current = null;
    if (canvasRef.current) canvasRef.current.style.cursor = "grab";
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let globe: ReturnType<typeof createGlobe> | null = null;
    let frame = 0;
    let phi = 0;
    let inView = true;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const globeMarkers = markers.map((marker) => ({ location: marker.location, size: markerSize, id: `${scope}-${marker.id}` }));
    const globeArcs = arcs.map((arc) => ({ from: arc.from, to: arc.to, id: `${scope}-${arc.id}` }));

    function animate() {
      if (globe && inView && !document.hidden) {
        if (!pointer.current && !reducedMotion.matches) {
          phi += speed;
          offset.current.phi += velocity.current.phi;
          offset.current.theta = Math.max(-0.4, Math.min(0.4, offset.current.theta + velocity.current.theta));
          velocity.current.phi *= 0.95;
          velocity.current.theta *= 0.95;
        }
        globe.update({ phi: phi + offset.current.phi, theta: theta + offset.current.theta });
      }
      frame = requestAnimationFrame(animate);
    }

    function resize() {
      if (!canvas || !canvas.offsetWidth) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = canvas.offsetWidth * dpr;
      if (globe) {
        globe.update({ width, height: width, devicePixelRatio: dpr });
        return;
      }
      globe = createGlobe(canvas, {
        devicePixelRatio: dpr, width, height: width, phi, theta, dark, diffuse,
        mapSamples, mapBrightness, baseColor, markerColor, glowColor, markerElevation,
        markers: globeMarkers, arcs: globeArcs, arcColor, arcWidth, arcHeight, opacity: 0.7,
      });
      canvas.style.opacity = "1";
      animate();
    }

    const resizeObserver = new ResizeObserver(resize);
    const intersectionObserver = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; });
    resizeObserver.observe(canvas);
    intersectionObserver.observe(canvas);
    resize();
    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      globe?.destroy();
      pointer.current = null;
    };
  }, [markers, arcs, markerColor, baseColor, arcColor, glowColor, dark, mapBrightness, markerSize, markerElevation, arcWidth, arcHeight, speed, theta, diffuse, mapSamples, scope]);

  function labelStyle(id: string, arc = false): CSSProperties {
    const anchor = `${arc ? "arc-" : ""}${scope}-${id}`;
    return {
      position: "absolute", positionAnchor: `--cobe-${anchor}`,
      bottom: "anchor(top)", left: "anchor(center)", translate: "-50% 0",
      marginBottom: 8, padding: "2px 6px", background: arc ? "#fff" : "#1a1a2e",
      color: arc ? "#1a1a2e" : "#fff", fontFamily: "monospace", fontSize: "0.6rem",
      letterSpacing: "0.08em", textTransform: "uppercase", whiteSpace: "nowrap", pointerEvents: "none",
      opacity: `var(--cobe-visible-${anchor}, 0)`,
      filter: `blur(calc((1 - var(--cobe-visible-${anchor}, 0)) * 8px))`,
      transition: "opacity 0.8s, filter 0.8s",
    };
  }

  return (
    <div className={`relative aspect-square select-none ${className}`} role="img" aria-label={`Globe showing ${markers.map(({ label }) => label).join(", ")}`}>
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onLostPointerCapture={handlePointerUp}
        aria-hidden="true"
        style={{ width: "100%", height: "100%", cursor: "grab", opacity: 0, transition: "opacity 1.2s ease", touchAction: "none" }}
      />
      {markers.map((marker) => <div key={marker.id} style={labelStyle(marker.id)} aria-hidden="true">{marker.label}</div>)}
      {arcs.filter(({ label }) => label).map((arc) => <div key={arc.id} style={labelStyle(arc.id, true)} aria-hidden="true">{arc.label}</div>)}
    </div>
  );
}
