"use client";

import * as React from "react";
import { TURN } from "./turn";
import { CANVAS2D } from "./canvas-painter";

/*
  Four turning equipment models, one per step of the pinned section.
  One smoothed progress value p (0…1 over the pin) drives everything, every frame:
    t = 4p − i is model i's own clock. Around each step boundary (t = 0 in, t = 1 out) the
    outgoing model slides out to the left while the next slides in from the right over the
    same window, one slot apart like a carousel, both still turning (no fades: the card clips
    them as they leave).
  The same p drives the step bars and the active step, so they never disagree.
  The moving layer is painted to a canvas (the kit's canvas painter): rewriting ~1,500 SVG
  paths a frame is what made Safari stutter. Static art stays SVG.
  Bundles are built by anatomy/*.mjs into public/anatomy/.
*/

const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const REST = 32; // angle each model starts its step at
const SWEEP = 150; // degrees turned while its step is on screen
const IDLE = 4; // degrees per second of idle drift
const W = 640;
const H = 520;

export const EquipmentStage = React.forwardRef(function EquipmentStage(
  { models, activeStep, reduced, hint, onStep, barHost },
  ref,
) {
  const n = models.length;
  const rootRef = React.useRef(null);
  const bodyRefs = React.useRef([]);
  const groundRefs = React.useRef([]);
  const live = React.useRef([]); // { controller, painter } per model
  const readoutRef = React.useRef(null);
  const titleRef = React.useRef(null);
  const figRef = React.useRef(null);
  const start = (activeStep + 0.5) / n;
  const state = React.useRef({ target: start, p: start, scroll: false, drift: 0, angles: [], offsets: [], drag: null, manual: false, step: activeStep, best: -1 });
  const hintId = React.useId();
  const frame = React.useRef(0);
  const visible = React.useRef(false);
  const [bundles, setBundles] = React.useState(() => models.map(() => null));
  const [near, setNear] = React.useState(false);

  // Load the bundles once the section is within reach.
  React.useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => entry.isIntersecting && setNear(true), { rootMargin: "900px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  React.useEffect(() => {
    if (!near) return;
    let alive = true;
    models.forEach((m, i) =>
      fetch(`/anatomy/${m.name}.json`)
        .then((r) => r.json())
        .then((b) => alive && setBundles((list) => list.map((x, j) => (j === i ? b : x))))
        .catch(() => {}),
    );
    return () => {
      alive = false;
    };
  }, [near, models]);

  const paint = React.useCallback(
    (dt) => {
      const s = state.current;
      // Exponential follow toward the scroll target: quick to respond, never steps.
      const k = 1 - Math.exp(-dt / (s.scroll ? 0.16 : 0.5));
      if (!s.drag?.active) s.p += (s.target - s.p) * k;
      if (!reduced && !s.manual && !s.drag) s.drift += dt * IDLE;
      const p = reduced ? s.target : s.p;

      // Step bars and the active step follow the same smoothed value.
      const step = Math.min(n - 1, Math.max(0, Math.floor(p * n)));
      if (barHost?.current) barHost.current.style.setProperty("--cnl-sp", Math.min(1, Math.max(0, p * n - step)).toFixed(4));
      if (step !== s.step) {
        s.step = step;
        if (s.scroll) onStep?.(step); // with no pin the step is chosen by a tap, not by p
      }

      let best = 0;
      let bestPresence = -1;
      for (let i = 0; i < n; i++) {
        const body = bodyRefs.current[i];
        const ground = groundRefs.current[i];
        if (!body || !ground) continue;
        const t = p * n - i;
        const vin = i === 0 ? 1 : smooth(-0.22, 0.22, t);
        const vout = i === n - 1 ? 1 : 1 - smooth(0.78, 1.22, t);
        const presence = vin * vout;
        if (presence > bestPresence) {
          bestPresence = presence;
          best = i;
        }
        if (reduced) {
          const on = i === step;
          body.style.opacity = ground.style.opacity = on ? "1" : "0";
          body.style.visibility = ground.style.visibility = on ? "visible" : "hidden";
          body.style.transform = ground.style.transform = "";
          if (!on) continue;
        }
        if (presence < 0.002) {
          if (body.style.visibility !== "hidden") body.style.visibility = ground.style.visibility = "hidden";
          continue;
        }
        body.style.visibility = ground.style.visibility = "visible";
        const enter = 1 - vin;
        const leave = 1 - vout;
        // Slide: in from the right, out to the left, model and its floor shadow together.
        const tx = (enter - leave) * 118;
        const slide = `translate3d(${tx.toFixed(3)}%, 0, 0)`;
        if (body.style.opacity !== "1") body.style.opacity = ground.style.opacity = "1";
        body.style.transform = ground.style.transform = slide;
        const angle = (reduced ? REST : REST + Math.max(-0.22, Math.min(1.22, t)) * SWEEP - enter * 70 + leave * 70 + s.drift) + (s.offsets[i] || 0);
        const L = live.current[i];
        if (L && Math.abs((s.angles[i] ?? 1e9) - angle) > 0.01) {
          L.controller.set({ spin: angle });
          L.painter?.paint();
          s.angles[i] = angle;
        }
      }
      if (best !== s.best) {
        s.best = best;
        if (titleRef.current) titleRef.current.textContent = models[best].title;
        if (figRef.current) figRef.current.textContent = models[best].fig;
      }
      const a = s.angles[best] ?? REST;
      const text = `${models[best].fig} · ${String(Math.round(((a % 360) + 360) % 360)).padStart(3, "0")}°`;
      if (readoutRef.current && readoutRef.current.textContent !== text) readoutRef.current.textContent = text;
      return (!reduced && !s.manual) || Math.abs(s.target - s.p) > 1e-4;
    },
    [models, n, reduced, onStep, barHost],
  );

  const loop = React.useCallback(() => {
    let last = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      const more = paint(dt);
      frame.current = more && visible.current ? requestAnimationFrame(tick) : 0;
    };
    frame.current = requestAnimationFrame(tick);
  }, [paint]);
  const kick = React.useCallback(() => {
    if (!frame.current && visible.current) loop();
  }, [loop]);

  // Mount the engine (canvas painter) on each stage as its markup lands.
  React.useEffect(() => {
    bundles.forEach((b, i) => {
      if (!b || live.current[i]) return;
      const stage = bodyRefs.current[i]?.querySelector(".iso-stage");
      if (!stage) return;
      const body = bodyRefs.current[i];
      // The painter compiles from computed styles and skips hidden elements: show the stage
      // (still transparent) while it compiles.
      const prevVis = body.style.visibility;
      const prevOp = body.style.opacity;
      body.style.visibility = "visible";
      body.style.opacity = "0";
      const controller = TURN.mount(stage, b.data, { painter: "canvas" });
      let painter = null;
      try {
        painter = CANVAS2D.mount(stage, controller);
      } catch {
        painter = null;
      }
      body.style.visibility = prevVis;
      body.style.opacity = prevOp;
      controller.set({ spin: REST });
      painter?.paint();
      live.current[i] = { controller, painter };
      state.current.angles[i] = undefined;
    });
    kick();
  }, [bundles, kick]);
  React.useEffect(
    () => () => {
      live.current.forEach((L) => {
        L?.painter?.destroy?.();
        L?.controller?.destroy?.();
      });
      live.current = [];
      cancelAnimationFrame(frame.current);
    },
    [],
  );

  React.useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => {
      visible.current = entry.isIntersecting;
      if (visible.current) kick();
      else {
        cancelAnimationFrame(frame.current);
        frame.current = 0;
      }
    });
    io.observe(el);
    return () => io.disconnect();
  }, [kick]);

  // Narrow screens and step clicks: ease toward the chosen step.
  React.useEffect(() => {
    const s = state.current;
    if (!s.scroll) {
      s.target = (activeStep + 0.5) / n;
      kick();
    }
  }, [activeStep, n, kick]);

  React.useImperativeHandle(
    ref,
    () => ({
      // Called by the pinned ScrollTrigger with its progress (0…1).
      progress(p) {
        const s = state.current;
        s.scroll = true;
        s.target = Math.min(1, Math.max(0, p));
        kick();
      },
      unpin() {
        const s = state.current;
        s.scroll = false;
        s.target = (s.step + 0.5) / n;
        kick();
      },
    }),
    [kick, n],
  );

  const loaded = bundles.some(Boolean);
  const finishDrag = (event) => {
    if (state.current.drag?.id !== event.pointerId) return;
    state.current.drag = null;
    event.currentTarget.removeAttribute("data-dragging");
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    kick();
  };

  return (
    <div
      ref={rootRef} className="cb-equip iso" data-theme="light"
      role="group" tabIndex={0} aria-label={`3D model: ${models[activeStep].title}`}
      aria-describedby={hintId}
      onPointerDown={(event) => {
        if (!event.isPrimary || event.button !== 0) return;
        const s = state.current;
        const index = Math.max(0, s.best);
        s.drag = { id: event.pointerId, x: event.clientX, y: event.clientY, index, offset: s.offsets[index] || 0, active: false };
      }}
      onPointerMove={(event) => {
        const s = state.current;
        const drag = s.drag;
        if (!drag || drag.id !== event.pointerId) return;
        const dx = event.clientX - drag.x;
        const dy = event.clientY - drag.y;
        if (!drag.active) {
          if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(dy)) return;
          drag.active = true;
          s.manual = true;
          event.currentTarget.setPointerCapture(event.pointerId);
          event.currentTarget.setAttribute("data-dragging", "true");
        }
        // Positive spin moves the model's front to the left in this projection.
        s.offsets[drag.index] = drag.offset - dx * 0.55;
        paint(0);
      }}
      onPointerUp={finishDrag}
      onPointerCancel={finishDrag}
      onLostPointerCapture={(event) => {
        // Touch starts with implicit capture on the canvas. Its release bubbles
        // when this container takes over; only our own lost capture ends a drag.
        if (event.target === event.currentTarget) finishDrag(event);
      }}
      onKeyDown={(event) => {
        if (!["ArrowLeft", "ArrowRight", "Home"].includes(event.key)) return;
        event.preventDefault();
        const s = state.current;
        const index = Math.max(0, s.best);
        s.manual = true;
        s.offsets[index] = event.key === "Home" ? 0 : (s.offsets[index] || 0) + (event.key === "ArrowRight" ? -1 : 1) * (event.shiftKey ? 45 : 15);
        paint(0);
      }}
    >
      <span id={hintId} className="cnl-sr">Drag left or right to rotate. You can also use the left and right arrow keys. Home resets the view.</span>
      <span className="cb-equip-corner" data-corner="fig" ref={figRef}>
        {models[activeStep].fig}
      </span>
      <span className="cb-equip-corner" data-corner="title" ref={titleRef}>
        {models[activeStep].title}
      </span>
      <span className="cb-equip-corner" data-corner="hint">
        {hint}
      </span>
      <span className="cb-equip-corner" data-corner="readout" ref={readoutRef}>
        {models[activeStep].fig + " · 032°"}
      </span>
      <div className="cb-models" aria-hidden="true">
        {models.map((m, i) => {
          const b = bundles[i];
          const sh = b?.shadow;
          return (
            <div key={m.name} className="cb-model">
              <div className="cb-fit">
                <svg
                  className="cb-ground"
                  viewBox={`0 0 ${W} ${H}`}
                  ref={(el) => {
                    groundRefs.current[i] = el;
                  }}
                  style={sh ? { transformOrigin: `${((sh.cx / W) * 100).toFixed(2)}% ${((sh.cy / H) * 100).toFixed(2)}%` } : undefined}
                >
                  <defs>
                    <radialGradient id={`cb-shadow-${m.name}`}>
                      <stop offset="0" stopColor="#3a2a1d" stopOpacity="0.42" />
                      <stop offset="0.6" stopColor="#3a2a1d" stopOpacity="0.18" />
                      <stop offset="1" stopColor="#3a2a1d" stopOpacity="0" />
                    </radialGradient>
                  </defs>
                  {sh ? <ellipse cx={sh.cx} cy={sh.cy + 10} rx={sh.rx * 1.12} ry={sh.ry * 1.18} fill={`url(#cb-shadow-${m.name})`} /> : null}
                </svg>
                <div
                  className="cb-body"
                  ref={(el) => {
                    bodyRefs.current[i] = el;
                  }}
                  dangerouslySetInnerHTML={b ? { __html: `<div class="iso-stage iso-turn">${b.back}${b.live}${b.front}</div>` } : undefined}
                />
              </div>
            </div>
          );
        })}
      </div>
      {!loaded ? <div className="cb-equip-loading">Loading models…</div> : null}
    </div>
  );
});
