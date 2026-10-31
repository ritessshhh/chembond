// Fig 2 — Reverse osmosis skid, after the ChemBond site photo (f805e3bc…JPG):
// four horizontal FRP pressure vessels (2 high × 2 deep) on a square-tube rack, stainless
// block manifolds at both ends with gauges, a vertical multistage high-pressure pump,
// a cartridge (micron) filter on its suction, a magnetic flowmeter on the discharge,
// the inlet with its valve, and an antiscalant tank with a dosing pump on its lid.
import { scene, finish, VERT, frameOf, PLATTER_TOP as PZ } from "./common.mjs";

const S = scene({ name: "ro", reach: 69, topReach: 60, top: 76, plinthR: 80 });
const { pipe, block, round, fitting, T } = S;

const SQ = 3.6;
const H2 = SQ / 2;
const frame = { material: "gunmetal", tone: "mid" };
const ss = { material: "chrome" }; // stainless
const VR = 6.5; // vessel radius
const VL = 50; // vessel body half length
const COLS = [-15, 1]; // vessel column y
const ROWS = [26, 44]; // vessel row z
const LZ = 10; // low pipe run height
const PR = 2; // pipe radius
const BR = 3; // fitting ball
const BD = 2.2; // flat distance (rim √(9−4.84)=2.04 ≥ PR)

S.plinth();
S.platter();

// ---- base frame ----
// Long rails are built in lengths meeting flush at the cross members and the centre line,
// so the painter's order stays acyclic at every turn.
for (const y of [-24, 24])
  for (const [x0, x1] of [[-63.8, -42], [-42, 0], [0, 42], [42, 63.8]])
    block(`frame.base.y${y}.${x0}`, [x0, y - H2, PZ], [x1, y + H2, PZ + SQ], { ...frame, details: { dots: [-60, -40, 40, 60].filter((x) => x > x0 && x < x1).map((x) => ({ at: [PZ + SQ, x, y], normal: [0, 0, 1], size: 0.45 })) } });
for (const x of [-62, -42, 42, 62]) block(`frame.cross.x${x}`, [x - H2, -24 + H2, PZ], [x + H2, 24 - H2, PZ + SQ], frame);

// ---- vessel racks at x = ±42 ----
const Z0 = PZ + SQ;
for (const x of [-42, 42]) {
  for (const y of [-24, 10]) block(`rack.post.${x}.${y}`, [x - H2, y - H2, Z0], [x + H2, y + H2, 52], { ...frame, details: { seams: [ROWS[0] - VR - SQ / 2, ROWS[1] - VR - SQ / 2] } });
  block(`rack.top.x${x}`, [x - H2, -24 - H2, 52], [x + H2, 10 + H2, 52 + SQ], { ...frame, details: { dots: [-24, 10].map((y) => ({ at: [52 + SQ, x, y], normal: [0, 0, 1], size: 0.45 })) } });
  for (const z of ROWS) block(`rack.bar.${x}.${z}`, [x - H2, -24 + H2, z - VR - SQ], [x + H2, 10 - H2, z - VR], frame);
}

// nameplate on the front-right rack post
{
  const plate = block("rack.nameplate", [36.8, 10 + H2, 8], [47.2, 10 + H2 + 0.8, 15], { r: 0.05, material: "steel", tone: "hi", details: { dots: [[37.8, 14], [46.2, 14]].map(([x, z]) => ({ at: [z, x, 10 + H2 + 0.8], normal: [0, 1, 0], size: 0.34 })) } });
  T.plane({ part: plate, o: [42, 10 + H2 + 0.8, 11.2], u: [1, 0, 0], v: [0, 0, -1], svg: `<path class="iso-line" data-tone="mid" data-free="true" d="M-4 -1.8H3M-4 -0.3H3.8M-4 1.2H1.2"/>` });
}

// ---- pressure vessels ----
for (const y of COLS)
  for (const z of ROWS) {
    const tag = `vessel.${y < 0 ? "back" : "front"}.${z === ROWS[0] ? "low" : "high"}`;
    const F = frameOf([0, y, z], [1, 0, 0], [0, 0, 1]);
    round({ name: `${tag}.body`, F, s0: -VL, s1: VL, r: VR, tone: "hi", crease: "lo", lit: true, details: { seams: [-VL + 4, VL - 4] } });
    for (const side of [-1, 1]) {
      const Fs = frameOf([side * VL, y, z], [side, 0, 0], [0, 0, 1]);
      round({ name: `${tag}.cap.${side > 0 ? "c" : "f"}`, F: Fs, s0: 0, s1: 3, r: VR + 0.7, material: "gunmetal", details: { seams: [0.9], bolts: [{ s: 3, r: VR - 0.4, count: 8, size: 0.36 }] } });
      round({ name: `${tag}.port.${side > 0 ? "c" : "f"}`, F: Fs, s0: 3, s1: 6, r: 1.8, ...ss });
    }
  }

// ---- end manifolds (stainless blocks) and their bridges ----
for (const side of [-1, 1]) {
  const x0 = side < 0 ? -60 : 56;
  const x1 = x0 + 4;
  for (const y of COLS) block(`manifold.${side > 0 ? "c" : "f"}.${y}`, [x0, y - 2.4, 20], [x1, y + 2.4, 50], { ...ss, tone: "hi", details: { seams: [ROWS[0] + 9], bevel: 0.3 } });
  block(`manifold.${side > 0 ? "c" : "f"}.bridge`, [x0, COLS[0] + 2.4, 20], [x1, COLS[1] - 2.4, 24], { ...ss, tone: "mid" });
  // pressure gauge on the back column's outer face
  const face = side < 0 ? x0 : x1;
  const dir = [side, 0, 0];
  pipe(`gauge.${side > 0 ? "c" : "f"}.stub`, [face, COLS[0], 40], [face + side * 2.6, COLS[0], 40], 1, { material: "brass" });
  const gauge = round({ name: `gauge.${side > 0 ? "c" : "f"}.case`, F: frameOf([face + side * 2.6, COLS[0], 40], dir, [0, 0, 1]), s0: 0, s1: 2.4, r: 4.4, material: "chrome", details: { seams: [1.9] } });
  const ticks = [];
  for (let i = 0; i <= 16; i++) {
    const a = ((-135 + (270 * i) / 16) * Math.PI) / 180;
    const r0 = i % 4 ? 2.9 : 2.5;
    ticks.push(`M${(Math.sin(a) * r0).toFixed(3)} ${(-Math.cos(a) * r0).toFixed(3)}L${(Math.sin(a) * 3.4).toFixed(3)} ${(-Math.cos(a) * 3.4).toFixed(3)}`);
  }
  const needle = ((-135 + 270 * (side < 0 ? 0.62 : 0.55)) * Math.PI) / 180;
  T.plane({
    part: gauge,
    o: [face + side * 5, COLS[0], 40],
    u: [0, -side, 0],
    v: [0, 0, -1],
    svg: `<path class="iso-line" data-tone="lo" d="${ticks.join("")}"/><path class="iso-line" data-tone="hi" data-free="end" d="M0 0L${(Math.sin(needle) * 2.7).toFixed(3)} ${(-Math.cos(needle) * 2.7).toFixed(3)}"/><circle class="iso-dot" r="0.4"/>`,
  });
}
// concentrate control valve with its handwheel on the front column's outer face
round({ name: "valve.concentrate.body", F: frameOf([60, COLS[1], 34], [1, 0, 0], [0, 0, 1]), s0: 0, s1: 3.6, r: 2.6, material: "brass", details: { seams: [1.2] } });
round({ name: "valve.concentrate.wheel", F: frameOf([63.6, COLS[1], 34], [1, 0, 0], [0, 0, 1]), s0: 0, s1: 1, r: 4, material: "copper", details: { bolts: [{ s: 1, r: 2.6, count: 5, size: 0.38 }] } });

// ---- high-pressure pump (vertical multistage) ----
const PX = -30;
const PY = 16;
block("pump.foot", [PX - 6, PY - 6, PZ], [PX + 6, PY + 6, 14], { material: "gunmetal", tone: "mid", details: { seams: [PZ + 1.4], dots: [[PX - 4.6, PY - 4.6], [PX + 4.6, PY - 4.6], [PX - 4.6, PY + 4.6], [PX + 4.6, PY + 4.6]].map(([x, y]) => ({ at: [14, x, y], normal: [0, 0, 1], size: 0.45 })) } });
round({ name: "pump.barrel", F: VERT(PX, PY), s0: 14, s1: 40, r: 4.2, ...ss, tone: "hi", details: { seams: [18, 22, 26, 30, 34] } });
round({ name: "pump.head", F: VERT(PX, PY), s0: 40, s1: 44, r: 5.4, material: "gunmetal", details: { bolts: [{ s: 44, r: 4.6, count: 4, size: 0.42, phase: 0.125 }] } });
round({ name: "pump.guard", F: VERT(PX, PY), s0: 44, s1: 49, r: 3.4, material: "steel", details: { seams: [46.5] } });
round({ name: "pump.motor", F: VERT(PX, PY), s0: 49, s1: 70, r: 6.2, material: "gunmetal", tone: "hi", details: { seams: [51, 68], ribs: { s0: 51, s1: 68, count: 36, seams: true, fade: [0.1, 0.55], tone: "lo" } } });
round({ name: "pump.cowl", F: VERT(PX, PY), s0: 70, s1: 74, r: 6.4, material: "gunmetal", details: { seams: [71.2] } });
block("pump.terminal", [PX - 2.2, PY + 6.2, 60], [PX + 2.2, PY + 9.2, 66], { material: "gunmetal", details: { dots: [62, 64].map((z) => ({ at: [z, PX, PY + 9.2], normal: [0, 1, 0], size: 0.35 })) } });

// ---- cartridge filter on the suction ----
const CX = -6;
block("cartridge.foot", [CX - 5, PY - 5, PZ], [CX + 5, PY + 5, 13], { material: "gunmetal", tone: "mid" });
round({ name: "cartridge.housing", F: VERT(CX, PY), s0: 13, s1: 36, r: 4.6, ...ss, tone: "hi", details: { seams: [15, 34] } });
round({ name: "cartridge.head", F: VERT(CX, PY), s0: 36, s1: 40, r: 5.4, material: "gunmetal", details: { bolts: [{ s: 40, r: 4.5, count: 6, size: 0.4 }] } });
round({ name: "cartridge.vent", F: VERT(CX, PY), s0: 40, s1: 42, r: 1.2, material: "brass" });
pipe("suction", [CX - 5, PY, LZ], [PX + 6, PY, LZ], PR, ss);

// ---- discharge: flowmeter, then round to the feed manifold ----
pipe("discharge.a", [PX - 6, PY, LZ], [-40, PY, LZ], PR, ss);
const meter = round({ name: "flowmeter.body", F: frameOf([-40, PY, LZ], [-1, 0, 0], [0, 0, 1]), s0: 0, s1: 8, r: 3.4, material: "gunmetal", details: { seams: [1.1, 6.9] } });
void meter;
block("flowmeter.neck", [-45, PY - 1.2, LZ + 3.4], [-43, PY + 1.2, LZ + 5.4], { material: "gunmetal" });
const head = block("flowmeter.head", [-47.4, PY - 2.6, LZ + 5.4], [-40.6, PY + 2.6, LZ + 10.4], { material: "gunmetal", tone: "hi", details: { bevel: 0.4 } });
T.plane({
  part: head,
  o: [-44, PY + 2.6, LZ + 8.2],
  u: [1, 0, 0],
  v: [0, 0, -1],
  svg: `<rect class="iso-fill" x="-2.6" y="-1.3" width="5.2" height="2.6" rx="0.4"/><path class="iso-line" data-tone="mid" d="M-2.6 -0.9Q-2.6 -1.3 -2.2 -1.3L2.2 -1.3Q2.6 -1.3 2.6 -0.9L2.6 0.9Q2.6 1.3 2.2 1.3L-2.2 1.3Q-2.6 1.3 -2.6 0.9Z"/><path class="iso-line" data-tone="hi" data-free="true" d="M-1.9 0.2H1.4"/>`,
});
pipe("discharge.b", [-48, PY, LZ], [-58 + BD, PY, LZ], PR, ss);
fitting("discharge.elbow.a", [-58, PY, LZ], BR, ["x", "-y"], BD, ss);
pipe("discharge.c", [-58, PY - BD, LZ], [-58, COLS[1] + BD, LZ], PR, ss);
fitting("discharge.elbow.b", [-58, COLS[1], LZ], BR, ["y", "z"], BD, ss);
pipe("discharge.riser", [-58, COLS[1], LZ + BD], [-58, COLS[1], 20], PR, ss);

// ---- inlet ----
pipe("inlet.a", [CX + 5, PY, LZ], [8 - BD, PY, LZ], PR, ss);
fitting("inlet.elbow", [8, PY, LZ], BR, ["-x", "y"], BD, ss);
pipe("inlet.b", [8, PY + BD, LZ], [8, 27, LZ], PR, ss);
round({ name: "valve.inlet.body", F: frameOf([8, 27, LZ], [0, 1, 0], [0, 0, 1]), s0: 0, s1: 6, r: 3, material: "brass", details: { seams: [1, 5] } });
block("valve.inlet.stem", [7.2, 29.2, LZ + 3], [8.8, 30.8, LZ + 4.6], { material: "steel" });
block("valve.inlet.lever", [7.4, 29.2, LZ + 4.6], [8.6, 38, LZ + 5.6], { material: "copper" });
pipe("inlet.c", [8, 33, LZ], [8, 36, LZ], PR, ss);
round({ name: "inlet.flange", F: frameOf([8, 36, LZ], [0, 1, 0], [0, 0, 1]), s0: 0, s1: 1.6, r: 4.2, ...ss, details: { bolts: [{ s: 1.6, r: 3.1, count: 4, size: 0.4, phase: 0.125 }] } });

// ---- antiscalant dosing ----
block("dosing.stand", [16, 8, PZ], [32, 22, 8], { material: "gunmetal", tone: "mid", details: { seams: [PZ + 1.2] } });
round({ name: "dosing.tank", F: VERT(24, 15), s0: 8, s1: 32, r: 6.6, tone: "hi", crease: "lo", details: { seams: [10, 29.5] } });
round({ name: "dosing.lid", F: VERT(24, 15), s0: 32, s1: 34, r: 7, tone: "hi", crease: "lo" });
block("dosing.pump", [20, 12, 34], [28, 18, 40], { material: "gold", tone: "hi", details: { bevel: 0.4, seams: [35.4] } });
round({ name: "dosing.knob", F: frameOf([24, 18, 37.4], [0, 1, 0], [0, 0, 1]), s0: 0, s1: 1.4, r: 1.8, material: "gunmetal", details: { ribs: { s0: 0.2, s1: 1.2, count: 20, seams: true, tone: "lo" } } });
round({ name: "dosing.head", F: frameOf([28, 15, 37], [1, 0, 0], [0, 0, 1]), s0: 0, s1: 2, r: 2.2, material: "chrome", details: { bolts: [{ s: 2, r: 1.4, count: 4, size: 0.3 }] } });

finish(S, {
  fig: "Fig 2",
  title: "RO membrane skid",
  label: "A reverse osmosis skid on a turntable: four horizontal membrane pressure vessels with end manifolds and gauges, a vertical multistage high-pressure pump, a cartridge filter, a magnetic flowmeter and an antiscalant dosing tank.",
  caption: "Reverse osmosis: a high-pressure pump drives feed water through four membrane vessels; antiscalant dosing keeps the membranes clean.",
});
