// Shared scaffolding for the four ChemBond equipment models.
// Each model is one turn group ("spin") on a turntable platter, standing on a static plinth.
// World units are about 1 px; x, y on the floor, z up. The platter top is z = PLATTER_TOP.

import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "./kit/iso-kit.mjs";
import * as G from "./kit/lathe.mjs";
import * as A from "./kit/audit.mjs";
import { turning } from "./kit/turn-build.mjs";
import * as TA from "./kit/turn-audit.mjs";
import { readFileSync } from "node:fs";

const HERE = dirname(fileURLToPath(import.meta.url));
export const ROOT = join(HERE, "..");
export { k, G, A };

export const WIDTH = 640;
export const HEIGHT = 520;
export const PLINTH_H = 9;
export const FOOT_H = 4;
export const PLATTER_T = 2.4;
export const PLATTER_TOP = PLATTER_T;

export const argv = process.argv.slice(2);
export const flag = (name) => argv.includes(name);

// A frame whose axis points along `a`, with `u` (projected off the axis) fixing angle 0.
export const frameOf = (o, a, u) => {
  const axis = G.unit3(a);
  const uu = u ? G.unit3(G.sub3(u, G.mul3(axis, G.dot3(u, axis)))) : G.frameAlong(o, axis).u;
  return { o, a: axis, u: uu, v: G.cross3(axis, uu) };
};
export const VERT = (x, y, z = 0) => G.frameOf([x, y, z], [0, 0, 1], [1, 0, 0], [0, 1, 0]);
export const AXES = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1], "-x": [-1, 0, 0], "-y": [0, -1, 0], "-z": [0, 0, -1] };
const upFor = (a) => (Math.abs(a[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1]);

/**
 * Scene: projection, recorder, turning builder and the turntable.
 * reach: the furthest any live part gets from the turn axis (sets the fit and the plinth).
 */
export function scene({ name, reach, top, azimuth = 38, elevation = 30, plinthR, pad = 26, topReach = reach, pivot = [0, 0] }) {
  const [cx, cy] = pivot;
  // Fit the swept volume: the plinth at the bottom, the full reach up to most of the height,
  // and the narrower top (frames and stacks are slimmer than their base clutter).
  const ring = [];
  for (let i = 0; i < 48; i++) {
    const t = (i / 48) * Math.PI * 2;
    const c = Math.cos(t);
    const s = Math.sin(t);
    ring.push([cx + c * topReach, cy + s * topReach, top], [cx + c * reach, cy + s * reach, top * 0.55], [cx + c * (plinthR + 2), cy + s * (plinthR + 2), -PLINTH_H - FOOT_H]);
  }
  const P = k.fitProjection(ring, WIDTH, HEIGHT, { pad, azimuth, elevation });
  const R = A.recorder(P);
  const T = turning(P, { recorder: R });
  const spin = T.group("spin", { turn: { pivot: [cx, cy] } });
  const layer = T.layer("model");
  T.stack(["back", "model", "front"]);
  const put = (item) =>
    R.put({ ...item, shapes: item.shapes.map((shape, index) => R.solid(Object.assign(shape, { name: shape.name ?? (index ? `${item.name}#${index + 1}` : item.name) }))) });

  // ---------- builders bound to the live group ----------
  const L = { group: spin, layer };
  const round = (o) => T.round({ ...L, tone: "mid", crease: "faint", ...o });
  const prism = (o) => T.prism({ ...L, tone: "mid", crease: "faint", ...o });
  const ball = (o) => T.ball({ ...L, tone: "hi", ...o });

  /** A straight round from a to b (pipe, rod, vessel, shaft). */
  const pipe = (n, a, b, r, o = {}) => {
    const d = G.sub3(b, a);
    const len = G.len3(d);
    return round({ name: n, F: frameOf(a, d, o.u ?? upFor(G.unit3(d))), s0: 0, s1: len, r, ...o });
  };
  /** A box on the floor plan, from z to z + h. */
  const box = (n, plan, z, h, o = {}) => prism({ name: n, plan, z, h, steps: o.steps ?? 2, ...o });
  /** A box between two corners [x0,y0,z0]-[x1,y1,z1]. */
  const block = (n, [x0, y0, z0], [x1, y1, z1], o = {}) =>
    box(n, { x: Math.min(x0, x1), y: Math.min(y0, y1), w: Math.abs(x1 - x0), d: Math.abs(y1 - y0), r: o.r ?? 0.4 }, Math.min(z0, z1), Math.abs(z1 - z0), o);
  /** A convex polygon prism along any axis. */
  const slabAlong = (n, F, polygon, s0, s1, o = {}) => prism({ name: n, F, polygon, s0, s1, ...o });
  /**
   * A fitting ball (elbow / tee / cross) with a flat per leg, so each pipe ends rim-on-flat.
   * legs: list of axis names or vectors; flat at distance d from the centre.
   */
  const fitting = (n, c, r, legs, d, o = {}) =>
    ball({ name: n, c, r, flats: legs.map((leg) => ({ n: typeof leg === "string" ? AXES[leg] : G.unit3(leg), d })), ...o });

  // ---------- static plinth (ground) ----------
  const plinth = () => {
    const S = (paths, style) => k.solidSvg(paths, style);
    const Ln = (d, style) => k.lineSvg(d, style);
    const base = { x: cx - plinthR, y: cy - plinthR, w: 2 * plinthR, d: 2 * plinthR, r: plinthR };
    const feet = [];
    for (let i = 0; i < 4; i++) {
      const t = ((i + 0.5) / 4) * Math.PI * 2;
      feet.push([cx + Math.cos(t) * (plinthR - 14), cy + Math.sin(t) * (plinthR - 14)]);
    }
    feet.sort((a, b) => k.depthOf([a[0], a[1], 0], P) - k.depthOf([b[0], b[1], 0], P));
    for (const [x, y] of feet) {
      const z0 = -PLINTH_H - FOOT_H;
      put({ name: `stand.foot.${Math.round(x)}.${Math.round(y)}`, layer: "back", at: [x, y, z0], svg: S(k.cylinder(x, y, 7, z0, FOOT_H, P, 28), { tone: "lo" }), shapes: [A.cylinder(x, y, 7, z0, FOOT_H, { ground: true })] });
    }
    const ticks = k.radialTicks(cx, cy, plinthR, 72, 6, 0, [2.2, 4.6], P);
    const inner =
      Ln(k.sideArc(cx, cy, plinthR, -PLINTH_H + 3, P, 96), { tone: "faint" }) +
      Ln(ticks.minor, { tone: "lo" }) +
      Ln(ticks.major, { tone: "mid" });
    const svg =
      `<path class="iso-halo" d="${k.haloOf(base, -PLINTH_H - FOOT_H, PLINTH_H, P)}"/>` +
      S(k.cylinder(cx, cy, plinthR, -PLINTH_H, PLINTH_H, P, 128, 1.2), { tone: "mid", inner }) +
      Ln(k.ring(cx, cy, plinthR - 2.2, 0, P, 160), { tone: "lo" }) +
      Ln(k.ring(cx, cy, plinthR - 4.6, 0, P, 160), { tone: "faint" }) +
      Ln(k.ring(cx, cy, plinthR - 7, 0, P, 120), { tone: "faint" });
    put({ name: "stand.plinth", layer: "back", at: [cx, cy, -PLINTH_H], bias: 4, svg, shapes: [A.cylinder(cx, cy, plinthR, -PLINTH_H, PLINTH_H, { ground: true })] });
  };

  // ---------- turntable platter (live) ----------
  const platterR = plinthR - 9;
  const platter = () =>
    round({
      name: "spin.platter",
      F: VERT(cx, cy),
      s0: 0,
      s1: PLATTER_T,
      r: platterR,
      tone: "hi",
      crease: "lo",
      material: "steel",
      details: { bolts: [{ s: PLATTER_T, r: platterR - 4, count: 24, size: 0.45, tone: "mid" }] },
    });

  return { name, P, R, T, spin, layer, put, round, prism, ball, pipe, box, block, slabAlong, fitting, plinth, platter, platterR, plinthR, reach, top, pivot };
}

export const follow = (values) => values;
export const poses = () => Array.from({ length: 720 }, (_, i) => ({ spin: i * 0.5 }));

/** Build, settle, audit and write the preview page and the site bundle. */
export function finish(S, { fig, title, label, hint = "Scroll to turn", readout = "0°", caption = "", crowd = [] }) {
  const { P, R, T, name } = S;
  const verify = flag("--verify");
  const out = T.build({ statics: R.items, poses, verify });
  A.settle(R, P);
  if (flag("--audit")) {
    A.auditOrExit(R, P);
    TA.orbitOrExit(T, R, P, {
      sweep: { at: (x) => ({ spin: x }), from: 0, to: 360, frame: 0.3 },
      crowd,
      quick: flag("--quick"),
      only: argv.find((a) => a.startsWith("--only="))?.slice(7).split(",") ?? null,
      log: flag("--verbose") ? (text) => console.log(`  … ${text}`) : null,
    });
  }
  const layerOf = (n) => R.items.filter((item) => item.layer === n).sort((a, b) => a.key - b.key).map((item) => item.svg);
  const back = k.figureSvg({ width: WIDTH, height: HEIGHT, label, body: layerOf("back") });
  const staticSvg = (list) => `<svg xmlns="http://www.w3.org/2000/svg" class="iso-svg iso-layer" viewBox="0 0 ${WIDTH} ${HEIGHT}" aria-hidden="true">${list.join("")}</svg>`;
  const front = staticSvg(layerOf("front"));
  const live = out.layerSvg("model", { width: WIDTH, height: HEIGHT });

  // Site bundle (light theme by CSS, markup is theme-neutral).
  mkdirSync(join(ROOT, "public", "anatomy"), { recursive: true });
  // Ground shadow under the plinth, in viewBox units (the page draws it as a soft ellipse
  // that stays on the floor while the model spins in and lifts away).
  const pts = [];
  for (let i = 0; i < 64; i++) {
    const t = (i / 64) * Math.PI * 2;
    pts.push(k.iso([S.pivot[0] + Math.cos(t) * S.plinthR, S.pivot[1] + Math.sin(t) * S.plinthR, -PLINTH_H - FOOT_H], P));
  }
  const xs = pts.map((q) => q[0]);
  const ys = pts.map((q) => q[1]);
  const shadow = { cx: (Math.min(...xs) + Math.max(...xs)) / 2, cy: (Math.min(...ys) + Math.max(...ys)) / 2, rx: (Math.max(...xs) - Math.min(...xs)) / 2, ry: (Math.max(...ys) - Math.min(...ys)) / 2 };
  const bundle = { name, width: WIDTH, height: HEIGHT, label, back, live, front, shadow, data: out.data };
  writeFileSync(join(ROOT, "public", "anatomy", `${name}.json`), JSON.stringify(bundle));
  writeFileSync(join(ROOT, "src", "components", "chembond", "anatomy", "turn.css"), `/* generated by anatomy/common.mjs: TURN_CSS */\n${out.css}\n`);

  // Standalone preview pages for the skill's capture/drive/turn-check tools.
  const stage = `<div class="iso-stage iso-turn cb-stage" tabindex="0" role="slider" aria-label="${title}: drag or use the arrow keys to turn it" aria-valuemin="0" aria-valuemax="359" aria-valuenow="0">${back}${live}${front}</div>`;
  const LIVE = readFileSync(join(HERE, "preview-live.js"), "utf8").replace("__DATA__", JSON.stringify(out.data));
  for (const theme of ["light", "dark"]) {
    const body = k.plateHtml({ fig, title, hint, readout, keys: [{ mark: "raised", label: "The skid and everything on it: one group on the turntable" }], caption, body: `<style>${out.css}\n.cb-stage{touch-action:pan-y;cursor:grab;outline:none}</style>${stage}` });
    const page = k.pageHtml({ title, theme, body, script: readFileSync(join(HERE, "kit", "turn.mjs"), "utf8").replace(/^export /gm, "") + (verify ? `window.__isoVerify = ${JSON.stringify(out.verify)};\n` : "") + LIVE, width: 700 });
    writeFileSync(join(HERE, "out", `${name}${verify ? "-verify" : ""}${theme === "light" ? "-light" : ""}.html`), page);
  }
  const kb = (JSON.stringify(out.data).length / 1024).toFixed(0);
  console.log(`${name}: ${out.report.parts} parts · data ${kb} KB · ${out.report.layers.map((l) => `${l.name}: ${l.planar} planar, ${l.framed} framed, ${l.dynamic} dynamic`).join(" · ")} · build ${out.report.seconds.toFixed(1)} s`);
  return out;
}
