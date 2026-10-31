// Fig 4 — HDPE pipeline, after the ChemBond site photo (IMG_6991 2.heic), as the pipe assembly
// alone: a black HDPE main with blue stripes resting on timber skids, an electrofusion coupler
// with terminal pins and fusion indicators, an electrofusion branch tee to a gate valve, a stub
// flange with a steel backing ring at one end, an open cut end showing the bore, and the
// electrofusion control unit that welds the joints.
import { scene, finish, VERT, frameOf, PLATTER_TOP as PZ } from "./common.mjs";

const S = scene({ name: "hdpe", reach: 60, topReach: 40, top: 46, plinthR: 70, pivot: [0, -2.5] });
const { block, round, T } = S;

const SKID = 4.2; // timber skid height
const PR = 8; // pipe radius
const FR = 9.6; // fitting radius
const AZ = PZ + SKID + PR; // pipe axis
const X = [1, 0, 0];

S.plinth();
S.platter();

// ---- timber skids under the bare pipe (clear of the fittings) ----
for (const x of [-44, -24, 47]) {
  block(`skid.${x}`, [x - 2.6, -12, PZ], [x + 2.6, 12, PZ + SKID], {
    tone: "mid",
    crease: "faint",
    material: "brass",
    details: { seams: [PZ + SKID / 2], dots: [-9, 9].map((y) => ({ at: [PZ + SKID, x, y], normal: [0, 0, 1], size: 0.42 })) },
  });
}

// ---- the main: HDPE with blue stripes ----
// ends covered by a fitting are "open": no cap face to draw (or to flip at edge-on)
const main = (name, x0, x1, ends = ["open", "open"]) =>
  round({ name, F: frameOf([x0, 0, AZ], X, [0, 0, 1]), s0: 0, s1: x1 - x0, r: PR, ends, material: "rubber", tone: "hi", crease: "lo", details: { ribs: { s0: 0, s1: x1 - x0, count: 4, phase: 0.125, fade: [0.12, 0.5], tone: "blue" } } });
const open = main("hdpe.main.a", -56, -10, ["flat", "open"]);
main("hdpe.main.b", 10, 24);
main("hdpe.main.c", 38, 54);
T.plane({ part: open, o: [-56, 0, AZ], u: [0, 1, 0], v: [0, 0, -1], svg: `<circle r="6.4" style="fill:var(--anatomy-shade-0);stroke:none"/><circle class="iso-line" data-tone="mid" r="6.4"/>` });

// ---- electrofusion coupler (the lit part) ----
round({ name: "ef.coupler", F: frameOf([-10, 0, AZ], X, [0, 0, 1]), s0: 0, s1: 20, r: FR, tone: "hi", crease: "lo", lit: true, details: { seams: [1.8, 18.2] } });
for (const x of [-5.5, 5.5]) {
  block(`ef.shroud.${x}`, [x - 1.9, -1.9, AZ + FR], [x + 1.9, 1.9, AZ + FR + 3.8], { material: "gunmetal", details: { bevel: 0.25 } });
  round({ name: `ef.pin.${x}`, F: VERT(x, 0), s0: AZ + FR + 3.8, s1: AZ + FR + 5.4, r: 0.75, material: "brass" });
}
for (const x of [-1.8, 1.8]) round({ name: `ef.indicator.${x}`, F: VERT(x, 0), s0: AZ + FR, s1: AZ + FR + 0.9, r: 0.65, material: "copper" });

// ---- electrofusion branch tee with gate valve ----
round({ name: "ef.tee", F: frameOf([24, 0, AZ], X, [0, 0, 1]), s0: 0, s1: 14, r: FR, tone: "hi", crease: "lo", details: { seams: [1.8, 12.2] } });
block("ef.tee.spigot", [27.2, -3.6, AZ + FR], [34.8, 3.6, AZ + FR + 1.8], { tone: "hi", crease: "lo" });
round({ name: "branch.riser", F: VERT(31, 0), s0: AZ + FR + 1.8, s1: AZ + FR + 6, r: 3.4, material: "rubber", tone: "hi" });
block("branch.valve", [27, -4, AZ + FR + 6], [35, 4, AZ + FR + 13], { material: "gunmetal", tone: "hi", details: { bevel: 0.3, seams: [AZ + FR + 7.3, AZ + FR + 11.7] } });
round({ name: "branch.bonnet", F: VERT(31, 0), s0: AZ + FR + 13, s1: AZ + FR + 17, r: 2.2, material: "steel" });
round({ name: "branch.spindle", F: VERT(31, 0), s0: AZ + FR + 17, s1: AZ + FR + 20.4, r: 0.9, material: "steel" });
round({ name: "branch.wheel", F: VERT(31, 0), s0: AZ + FR + 20.4, s1: AZ + FR + 21.4, r: 4.8, material: "copper", details: { bolts: [{ s: AZ + FR + 21.4, r: 2.8, count: 5, size: 0.36 }, { s: AZ + FR + 21.4, r: 0, count: 1, size: 0.42 }] } });

// ---- stub flange and backing ring at the far end ----
round({ name: "hdpe.backing", F: frameOf([54, 0, AZ], X, [0, 0, 1]), s0: 0, s1: 2.2, r: 11.6, material: "steel", details: { bolts: [{ s: 2.2, r: 10, count: 8, size: 0.42, phase: 0.06 }] } });
round({ name: "hdpe.stub", F: frameOf([56.2, 0, AZ], X, [0, 0, 1]), s0: 0, s1: 2.2, r: 9.8, material: "rubber", tone: "hi" });

// ---- electrofusion control unit on the turntable beside the coupler ----
const UY = -24;
const unit = block("ef.unit", [-6, UY - 4, PZ], [6, UY + 4, PZ + 9], { material: "gunmetal", tone: "hi", details: { bevel: 0.4, seams: [PZ + 1.4] } });
T.plane({
  part: unit,
  o: [0, UY + 4, PZ + 5.6],
  u: [1, 0, 0],
  v: [0, 0, -1],
  svg: `<rect x="-3.6" y="-1.6" width="7.2" height="3.2" rx="0.4" style="fill:var(--anatomy-shade-0);stroke:none"/><path class="iso-line" data-tone="mid" d="M-3.2 -1.6H3.2Q3.6 -1.6 3.6 -1.2V1.2Q3.6 1.6 3.2 1.6H-3.2Q-3.6 1.6 -3.6 1.2V-1.2Q-3.6 -1.6 -3.2 -1.6Z"/><path class="iso-line" data-tone="hi" data-free="true" d="M-2.6 0H1.8"/>`,
});
for (const x of [-4.4, 4.4]) block(`ef.unit.handle.${x}`, [x - 0.6, UY - 0.6, PZ + 9], [x + 0.6, UY + 0.6, PZ + 12.4], { material: "steel" });
block("ef.unit.grip", [-5, UY - 0.6, PZ + 12.4], [5, UY + 0.6, PZ + 13.6], { material: "steel" });

finish(S, {
  fig: "Fig 4",
  title: "HDPE pipeline",
  label: "An HDPE water main on a turntable, resting on timber skids: an electrofusion coupler with terminal pins, a branch tee to a gate valve, a stub flange with a backing ring, an open cut end, and the electrofusion control unit.",
  caption: "HDPE pipelines: lengths are joined by electrofusion couplers and tees, then pressure tested.",
});
