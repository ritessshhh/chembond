// Fig 3 — Pump house, after the ChemBond site photo (IMG_8999.JPG):
// three end-suction centrifugal pump sets on concrete plinths (motor, fan cowl, terminal box,
// coupling guard, volute), a Y-strainer on each suction, check and gate valves with handwheels
// and pressure gauges on each discharge, and common suction and discharge headers on supports.
import { scene, finish, frameOf, PLATTER_TOP as PZ } from "./common.mjs";

const S = scene({ name: "pumps", reach: 60, topReach: 48, top: 70, plinthR: 71 });
const { pipe, block, round, fitting, prism, T } = S;

const PUMPS = [-30, 0, 30];
const Z1 = PZ + 4.6; // plinth top
const Z2 = Z1 + 2.4; // base frame top
const AZ = Z2 + 8.6; // shaft height (motor r 7 sits on 1.6 feet)
const SY = 36; // suction header y
const DY = 7; // discharge column / header y
const TZ = 64; // discharge header height
const HR = 3.4; // header pipe radius
const HB = 5; // header fitting ball
const HD = 3.5; // flat distance (rim √(25−12.25)=3.57 ≥ HR)
const iron = { material: "gunmetal" };
const concrete = { tone: "mid", crease: "faint" };
const Y = [0, 1, 0];
const along = (px, y0, y1, r, extra) => ({ F: frameOf([px, y0, AZ], Y, [0, 0, 1]), s0: 0, s1: y1 - y0, r, ...extra });

const gaugeFace = (r) => {
  const ticks = [];
  for (let i = 0; i <= 16; i++) {
    const a = ((-135 + (270 * i) / 16) * Math.PI) / 180;
    const r0 = i % 4 ? r * 0.78 : r * 0.66;
    ticks.push(`M${(Math.sin(a) * r0).toFixed(3)} ${(-Math.cos(a) * r0).toFixed(3)}L${(Math.sin(a) * r * 0.92).toFixed(3)} ${(-Math.cos(a) * r * 0.92).toFixed(3)}`);
  }
  return ticks.join("");
};

S.plinth();
S.platter();

for (const [i, px] of PUMPS.entries()) {
  const tag = `pump${i + 1}`;
  // plinth, base frame, motor feet
  block(`${tag}.plinth`, [px - 9, -27, PZ], [px + 9, 12, Z1], { ...concrete, details: { seams: [PZ + 1.2], dots: [[px - 8, -26], [px + 8, -26], [px - 8, 11], [px + 8, 11]].map(([x, y]) => ({ at: [Z1, x, y], normal: [0, 0, 1], size: 0.5, tone: "mid" })) } });
  block(`${tag}.base`, [px - 7, -25, Z1], [px + 7, 10, Z2], { ...iron, tone: "mid", details: { dots: [[px - 5.6, -23.6], [px + 5.6, -23.6], [px - 5.6, 8.6], [px + 5.6, 8.6]].map(([x, y]) => ({ at: [Z2, x, y], normal: [0, 0, 1], size: 0.42 })) } });
  block(`${tag}.feet`, [px - 5.5, -20, Z2], [px + 5.5, -9, AZ - 7], { ...iron, tone: "mid" });
  // motor, cowl, terminal box
  round({ name: `${tag}.motor`, ...along(px, -22, -6, 7), material: "gunmetal", tone: "hi", details: { ribs: { s0: 1.4, s1: 14.6, count: 40, seams: true, fade: [0.1, 0.55], tone: "lo" } } });
  round({ name: `${tag}.cowl`, ...along(px, -25.6, -22, 7.3), material: "steel", details: { seams: [1.2] } });
  block(`${tag}.terminal`, [px - 2.6, -17, AZ + 7], [px + 2.6, -11.5, AZ + 10.4], { ...iron, details: { dots: [-1.4, 1.4].map((dx) => ({ at: [AZ + 10.4, px + dx, -14.2], normal: [0, 0, 1], size: 0.36 })) } });
  // coupling guard and volute
  round({ name: `${tag}.guard`, ...along(px, -6, 4, 3.4), material: "steel", details: { seams: [2, 8] } });
  round({ name: `${tag}.volute`, ...along(px, 4, 10, 8), material: "gunmetal", tone: "hi", details: { seams: [1.4], bolts: [{ s: 6, r: 6.6, count: 8, size: 0.42, phase: 0.06 }] } });
  block(`${tag}.volute.foot`, [px - 3, 5, Z2], [px + 3, 9, AZ - 8], iron);
  // suction: nozzle, Y-strainer (with its 45° screen leg), butterfly valve, pipe to the header tee
  round({ name: `${tag}.nozzle`, ...along(px, 10, 13, 3), ...iron });
  const SF = frameOf([px - 3.8, 0, 0], [1, 0, 0], [0, 1, 0]); // u = y, v = z
  prism({ name: `${tag}.strainer`, F: SF, polygon: [[13, AZ - 5.2], [17.54, AZ - 5.2], [21, AZ - 3.2], [21, AZ + 6], [13, AZ + 6]], s0: 0, s1: 7.6, material: "gunmetal", tone: "hi", bevel: 0.3, details: { dots: [[16, AZ + 6], [18, AZ + 6]].map(([y, z]) => ({ at: [3.8, y, z], normal: [0, 0, 1], size: 0.38 })) } });
  // screen leg at 60° below the axis (a 45° leg points along the camera ray at some turn angles)
  const LEG = [0, 0.5, -Math.sqrt(3) / 2];
  const LEG_AT = [px, 19.27, AZ - 4.2];
  round({ name: `${tag}.strainer.leg`, F: frameOf(LEG_AT, LEG, [1, 0, 0]), s0: 0, s1: 3.6, r: 1.5, ends: ["open", "open"], material: "gunmetal" }); // both ends covered: body facet and plug
  round({ name: `${tag}.strainer.plug`, F: frameOf(LEG_AT, LEG, [1, 0, 0]), s0: 3.6, s1: 4.5, r: 1.9, material: "brass" });
  round({ name: `${tag}.suction.a`, ...along(px, 21, 25, 3), ...iron });
  round({ name: `${tag}.butterfly`, ...along(px, 25, 28, 4.2), material: "steel", details: { bolts: [{ s: 3, r: 3.6, count: 6, size: 0.36 }] } });
  block(`${tag}.butterfly.lever`, [px - 0.7, 25.8, AZ + 4.2], [px + 0.7, 27.2, AZ + 9.4], { material: "copper" });
  round({ name: `${tag}.suction.b`, ...along(px, 28, SY - HD, 3), ...iron });
  // discharge: boss on the volute, check valve, gate valve with bonnet and handwheel, gauge, riser to the header tee
  block(`${tag}.boss`, [px - 2.8, 4.8, AZ + 8], [px + 2.8, 9.2, AZ + 9.6], iron);
  pipe(`${tag}.riser.a`, [px, DY, AZ + 9.6], [px, DY, 32], 2.4, iron);
  round({ name: `${tag}.check`, F: frameOf([px, DY, 32], [0, 0, 1], [1, 0, 0]), s0: 0, s1: 5.5, r: 3.4, material: "gunmetal", tone: "hi", details: { seams: [1, 4.5] } });
  pipe(`${tag}.riser.b`, [px, DY, 37.5], [px, DY, 40], 2.4, iron);
  block(`${tag}.gate`, [px - 3.4, DY - 3.4, 40], [px + 3.4, DY + 3.4, 46.4], { material: "gunmetal", tone: "hi", details: { bevel: 0.3, seams: [41.2, 45.2] } });
  round({ name: `${tag}.bonnet`, F: frameOf([px + 3.4, DY, 43.2], [1, 0, 0], [0, 0, 1]), s0: 0, s1: 5, r: 1.8, material: "steel", details: { seams: [2.4] } });
  round({ name: `${tag}.wheel`, F: frameOf([px + 8.4, DY, 43.2], [1, 0, 0], [0, 0, 1]), s0: 0, s1: 1, r: 4, material: "copper", details: { bolts: [{ s: 1, r: 2.4, count: 5, size: 0.36 }, { s: 1, r: 0, count: 1, size: 0.42 }] } });
  pipe(`${tag}.gauge.stub`, [px - 3.4, DY, 43.2], [px - 5.8, DY, 43.2], 0.9, { material: "brass" });
  const gauge = round({ name: `${tag}.gauge`, F: frameOf([px - 5.8, DY, 43.2], [-1, 0, 0], [0, 0, 1]), s0: 0, s1: 2.2, r: 3.6, material: "chrome", details: { seams: [1.7] } });
  const needle = ((-135 + 270 * (0.48 + 0.06 * i)) * Math.PI) / 180;
  T.plane({ part: gauge, o: [px - 8, DY, 43.2], u: [0, 1, 0], v: [0, 0, -1], svg: `<path class="iso-line" data-tone="lo" d="${gaugeFace(3)}"/><path class="iso-line" data-tone="hi" data-free="end" d="M0 0L${(Math.sin(needle) * 2.3).toFixed(3)} ${(-Math.cos(needle) * 2.3).toFixed(3)}"/><circle class="iso-dot" r="0.36"/>` });
  pipe(`${tag}.riser.c`, [px, DY, 46.4], [px, DY, TZ - HD], 2.4, iron);
  // header tees
  fitting(`header.d.tee${i + 1}`, [px, DY, TZ], HB, ["x", "-x", "-z"], HD, iron);
  fitting(`header.s.tee${i + 1}`, [px, SY, AZ], HB, ["x", "-x", "-y"], HD, iron);
}

// floor drain grating behind the motors
{
  const holes = [];
  for (let x = -38; x <= 38; x += 2.4) for (const y of [-34.6, -32.4]) holes.push({ at: [PZ + 0.8, x, y], normal: [0, 0, 1], size: 0.28, tone: "lo" });
  block("drain.grating", [-40, -36, PZ], [40, -31, PZ + 0.8], { material: "steel", tone: "mid", details: { dots: holes } });
}

// headers: segments between tees, flanges at the ends
const segments = [[-44, PUMPS[0] - HD], [PUMPS[0] + HD, PUMPS[1] - HD], [PUMPS[1] + HD, PUMPS[2] - HD], [PUMPS[2] + HD, 44]];
for (const [j, [x0, x1]] of segments.entries()) {
  pipe(`header.d.${j}`, [x0, DY, TZ], [x1, DY, TZ], HR, { material: "steel", tone: "hi" });
  pipe(`header.s.${j}`, [x0, SY, AZ], [x1, SY, AZ], HR, { material: "steel", tone: "hi" });
}
for (const side of [-1, 1]) {
  for (const [n, y, z] of [["d", DY, TZ], ["s", SY, AZ]]) round({ name: `header.${n}.flange.${side > 0 ? "r" : "l"}`, F: frameOf([side * 44, y, z], [side, 0, 0], [0, 0, 1]), s0: 0, s1: 1.6, r: 5.2, ...iron, details: { bolts: [{ s: 1.6, r: 4.2, count: 6, size: 0.4 }] } });
  // discharge header support post on a base plate
  const x = side * 15;
  block(`support.plate.${side}`, [x - 3, DY - 3.6, PZ], [x + 3, DY + 3.6, PZ + 1], { material: "steel", details: { dots: [[x - 2, DY - 2.6], [x + 2, DY + 2.6]].map(([a, b]) => ({ at: [PZ + 1, a, b], normal: [0, 0, 1], size: 0.38 })) } });
  block(`support.post.${side}`, [x - 1.6, DY - 1.6, PZ + 1], [x + 1.6, DY + 1.6, TZ - HR], { material: "gunmetal", tone: "mid" });
  // suction header pedestal
  block(`support.pedestal.${side}`, [x - 3, SY - 3, PZ], [x + 3, SY + 3, AZ - HR], { ...concrete, details: { seams: [PZ + 1.2] } });
}

finish(S, {
  fig: "Fig 3",
  title: "Pump house",
  label: "A pump house on a turntable: three centrifugal pump sets on concrete plinths with suction strainers, check valves, gate valves and gauges, joined by common suction and discharge headers.",
  caption: "Pumping: three pump sets share a suction header and a discharge header; each has a strainer, a check valve, a gate valve and a gauge.",
});
