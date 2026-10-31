// Fig 1 — Ultrafiltration skid, after the ChemBond site photo (b0267374…JPG):
// a blue square-tube cage, two white UF modules with blue end caps on clamp bands,
// a white PVC top manifold, a filtrate drop with a ball valve, a concentrate line with
// a pressure gauge, a front feed header with an inlet valve, a control enclosure and
// two dosing pumps on a shelf.
import { scene, finish, VERT, frameOf, PLATTER_TOP as PZ, G } from "./common.mjs";

const S = scene({ name: "uf", reach: 56, top: 131, plinthR: 66 });
const { pipe, block, round, fitting, T } = S;

// ---- dimensions ----
const SQ = 3.2; // square tube
const H2 = SQ / 2;
const XP = 36; // post centre x
const YP = 18; // post centre y
const ZM = 60; // mid rail bottom
const ZT = 118; // top rail bottom
const VX = 12; // vessel centre x
const VR = 8; // vessel radius
const PR = 2.2; // PVC pipe radius
const BR = 3.4; // fitting ball radius
const BD = 2.5; // fitting flat distance (rim √(BR²−BD²) = 2.30 ≥ PR)
const TZ = 127; // top manifold height
const FZ = 9.6; // feed header height
const FY = 12.7; // feed header y
const FBR = 3.2; // feed fitting ball
const FBD = 2.3;
const frame = { material: "gunmetal", tone: "mid" };
const pvc = { tone: "hi", crease: "faint" };

// ---- turntable ----
S.plinth();
S.platter();

// ---- skid frame ----
// Long members are built as two halves meeting flush at x = 0, and posts as two lengths meeting
// at the mid rail: shorter convex pieces keep the cage free of painter's-order cycles at any turn.
for (const y of [-YP, YP]) {
  for (const [h, x0, x1] of [["l", -XP - H2, 0], ["r", 0, XP + H2]]) {
    block(`frame.base.y${y}.${h}`, [x0, y - H2, PZ], [x1, y + H2, PZ + SQ], { ...frame, details: { dots: [h === "l" ? -XP + 6 : XP - 6].map((x) => ({ at: [PZ + SQ, x, y], normal: [0, 0, 1], size: 0.45 })) } });
    block(`frame.mid.y${y}.${h}`, [Math.max(x0, -XP + H2), y - H2, ZM], [Math.min(x1, XP - H2), y + H2, ZM + SQ], frame);
    block(`frame.top.y${y}.${h}`, [x0, y - H2, ZT], [x1, y + H2, ZT + SQ], { ...frame, details: { dots: [h === "l" ? -XP : XP].map((x) => ({ at: [ZT + SQ, x, y], normal: [0, 0, 1], size: 0.45 })) } });
  }
}
for (const x of [-XP, XP]) {
  block(`frame.cross.x${x}`, [x - H2, -YP + H2, PZ], [x + H2, YP - H2, PZ + SQ], frame);
  block(`frame.topcross.x${x}`, [x - H2, -YP + H2, ZT], [x + H2, YP - H2, ZT + SQ], frame);
  for (const y of [-YP, YP]) {
    block(`frame.post.${x}.${y}.lo`, [x - H2, y - H2, PZ + SQ], [x + H2, y + H2, ZM], frame);
    block(`frame.post.${x}.${y}.hi`, [x - H2, y - H2, ZM], [x + H2, y + H2, ZT], frame);
  }
}
for (const x of [-VX, VX]) block(`frame.sole.x${x}`, [x - H2, -YP + H2, PZ], [x + H2, YP - H2, PZ + SQ], frame);

// ---- UF modules ----
for (const x of [-VX, VX]) {
  const tag = `uf.${x < 0 ? "a" : "b"}`;
  round({ name: `${tag}.cap.bottom`, F: VERT(x, 0), s0: PZ + SQ, s1: 13.6, r: VR + 0.6, material: "gunmetal", details: { seams: [PZ + SQ + 1.2], bolts: [{ s: 13.6, r: VR - 0.6, count: 8, size: 0.38 }] } });
  round({ name: `${tag}.body.lower`, F: VERT(x, 0), s0: 13.6, s1: ZM - 2, r: VR, tone: "hi", crease: "lo", lit: true, details: { seams: [16.4] } });
  round({ name: `${tag}.band`, F: VERT(x, 0), s0: ZM - 2, s1: ZM + 1.2, r: VR + 0.9, material: "steel", details: { bolts: [{ s: ZM + 1.2, r: VR + 0.45, count: 2, size: 0.42, phase: 0.25 }] } });
  round({ name: `${tag}.body.upper`, F: VERT(x, 0), s0: ZM + 1.2, s1: 100, r: VR, tone: "hi", crease: "lo", lit: true, details: { seams: [97.2] } });
  round({ name: `${tag}.cap.top`, F: VERT(x, 0), s0: 100, s1: 107, r: VR + 0.6, material: "gunmetal", details: { seams: [105.8], bolts: [{ s: 107, r: VR - 0.6, count: 8, size: 0.38 }] } });
  // strap from the band back to the rear mid rail (tangent to the band, flush on the rail)
  block(`${tag}.strap`, [x - 1.4, VR + 0.9, ZM - 1.6], [x + 1.4, YP - H2, ZM + 0.8], { material: "steel", tone: "mid" });
  // feed port block on the bottom cap (tangent to the cap), facing the feed header
  block(`${tag}.port`, [x - 2.6, VR + 0.6, 7.2], [x + 2.6, FY - FBD, 12.2], { material: "gunmetal", details: { dots: [-1.6, 1.6].map((dx) => ({ at: [12.2, x + dx, (VR + 0.6 + FY - FBD) / 2], normal: [0, 0, 1], size: 0.36 })) } });
  // top nipple to the manifold tee
  pipe(`${tag}.nipple`, [x, 0, 107], [x, 0, TZ - BD], PR, { ...pvc, details: { seams: [3] } });
}

// ---- top manifold (permeate) ----
fitting("pvc.tee.a", [-VX, 0, TZ], BR, ["x", "-x", "-z"], BD, pvc);
fitting("pvc.tee.b", [VX, 0, TZ], BR, ["x", "-x", "-z"], BD, pvc);
pipe("pvc.header", [-VX + BD, 0, TZ], [VX - BD, 0, TZ], PR, pvc);
pipe("pvc.left.run", [-VX - BD, 0, TZ], [-28 + BD, 0, TZ], PR, pvc);
fitting("pvc.elbow.lt", [-28, 0, TZ], BR, ["x", "-z"], BD, pvc);
pipe("pvc.left.drop.upper", [-28, 0, TZ - BD], [-28, 0, 84], PR, pvc);
// filtrate ball valve
round({ name: "valve.filtrate.body", F: VERT(-28, 0), s0: 76, s1: 84, r: 3.4, tone: "hi", crease: "lo", details: { seams: [77.2, 82.8] } });
block("valve.filtrate.stem", [-28.8, 3.4, 79.2], [-27.2, 5.2, 80.8], { material: "steel" });
block("valve.filtrate.lever", [-28.8, 5.2, 79.4], [-20.4, 6.4, 80.6], { material: "gunmetal", tone: "mid" });
pipe("pvc.left.drop.lower", [-28, 0, 76], [-28, 0, 20 + BD], PR, pvc);
fitting("pvc.elbow.lb", [-28, 0, 20], BR, ["z", "-x"], BD, pvc);
pipe("pvc.filtrate.out", [-28 - BD, 0, 20], [-46, 0, 20], PR, pvc);
round({ name: "pvc.filtrate.flange", F: frameOf([-46, 0, 20], [-1, 0, 0], [0, 0, 1]), s0: 0, s1: 1.6, r: 4.4, tone: "hi", crease: "lo", details: { bolts: [{ s: 1.6, r: 3.2, count: 4, size: 0.4, phase: 0.125 }] } });

// ---- concentrate line with pressure gauge ----
pipe("pvc.right.run", [VX + BD, 0, TZ], [28 - BD, 0, TZ], PR, pvc);
fitting("pvc.elbow.rt", [28, 0, TZ], BR, ["-x", "-z"], BD, pvc);
pipe("pvc.right.drop.upper", [28, 0, TZ - BD], [28, 0, 100 + BD], PR, pvc);
fitting("pvc.tee.gauge", [28, 0, 100], BR, ["z", "-z", "y"], BD, pvc);
pipe("gauge.stub", [28, BD, 100], [28, 5.6, 100], 1.2, { material: "brass" });
const gauge = round({ name: "gauge.case", F: frameOf([28, 5.6, 100], [0, 1, 0], [0, 0, 1]), s0: 0, s1: 2.6, r: 5.4, material: "chrome", details: { seams: [2.1] } });
{
  // dial face in the case's front plane: u = +x, v = −z (svg y down)
  const ticks = [];
  for (let i = 0; i <= 20; i++) {
    const a = ((-135 + (270 * i) / 20) * Math.PI) / 180;
    const r0 = i % 5 ? 3.6 : 3.1;
    ticks.push(`M${(Math.sin(a) * r0).toFixed(3)} ${(-Math.cos(a) * r0).toFixed(3)}L${(Math.sin(a) * 4.2).toFixed(3)} ${(-Math.cos(a) * 4.2).toFixed(3)}`);
  }
  const needle = ((-135 + 270 * 0.42) * Math.PI) / 180;
  const svg =
    `<path class="iso-line" data-tone="lo" d="${ticks.join("")}"/>` +
    `<path class="iso-line" data-tone="hi" data-free="end" d="M0 0L${(Math.sin(needle) * 3.3).toFixed(3)} ${(-Math.cos(needle) * 3.3).toFixed(3)}"/>` +
    `<circle class="iso-dot" r="0.45" cx="0" cy="0"/>`;
  T.plane({ part: gauge, o: [28, 8.2, 100], u: [1, 0, 0], v: [0, 0, -1], svg, fade: [0.04, 0.3] });
}
pipe("pvc.right.drop.lower", [28, 0, 100 - BD], [28, 0, 30 + BD], PR, pvc);
fitting("pvc.elbow.rb", [28, 0, 30], BR, ["z", "x"], BD, pvc);
pipe("pvc.concentrate.out", [28 + BD, 0, 30], [46, 0, 30], PR, pvc);
round({ name: "pvc.concentrate.flange", F: frameOf([46, 0, 30], [1, 0, 0], [0, 0, 1]), s0: 0, s1: 1.6, r: 4.4, tone: "hi", crease: "lo", details: { bolts: [{ s: 1.6, r: 3.2, count: 4, size: 0.4, phase: 0.125 }] } });

// ---- feed header (front, low) ----
fitting("feed.elbow.a", [-VX, FY, FZ], FBR, ["-y", "x"], FBD, pvc);
fitting("feed.tee.b", [VX, FY, FZ], FBR, ["-y", "-x", "x"], FBD, pvc);
pipe("feed.header", [-VX + FBD, FY, FZ], [VX - FBD, FY, FZ], PR, pvc);
pipe("feed.in.a", [VX + FBD, FY, FZ], [22, FY, FZ], PR, pvc);
round({ name: "valve.feed.body", F: frameOf([22, FY, FZ], [1, 0, 0], [0, 0, 1]), s0: 0, s1: 8, r: 3.4, tone: "hi", crease: "lo", details: { seams: [1.2, 6.8] } });
block("valve.feed.stem", [25.2, FY - 0.8, FZ + 3.4], [26.8, FY + 0.8, FZ + 5.2], { material: "steel" });
block("valve.feed.lever", [25.2, FY - 0.6, FZ + 5.2], [34, FY + 0.6, FZ + 6.4], { material: "gunmetal", tone: "mid" });
pipe("feed.in.b", [30, FY, FZ], [46, FY, FZ], PR, pvc);
round({ name: "feed.flange", F: frameOf([46, FY, FZ], [1, 0, 0], [0, 0, 1]), s0: 0, s1: 1.6, r: 4.4, tone: "hi", crease: "lo", details: { bolts: [{ s: 1.6, r: 3.2, count: 4, size: 0.4, phase: 0.125 }] } });

// ---- control enclosure on a rail across the left posts ----
block("panel.rail", [-XP - H2 - 1.6, -YP - H2, 70], [-XP - H2, YP + H2, 73], { material: "steel", details: { dots: [-YP, YP].map((y) => ({ at: [71.5, -XP - H2 - 1.6, y], normal: [-1, 0, 0], size: 0.4 })) } });
// Two stacked compartments (control above, power below), each with its own door: half-height
// faces also keep the turn's per-step area change small where the doors go edge-on.
const DOOR_X = -XP - H2 - 13.6;
const BACK_X = -XP - H2 - 1.6;
const hinge = (z) => ({ at: [z, DOOR_X, -9.2], normal: [-1, 0, 0], size: 0.45 });
const lower = block("panel.lower", [DOOR_X, -11, 62], [BACK_X, 11, 79], { tone: "hi", crease: "lo", details: { seams: [63.4], bevel: 0.6, dots: [66, 75].map(hinge) } });
const upper = block("panel.upper", [DOOR_X, -11, 79], [BACK_X, 11, 96], { tone: "hi", crease: "lo", details: { seams: [94.6], bevel: 0.6, dots: [83, 92].map(hinge) } });
// door hardware: a handle on each door, three indicator lamps, a display and a label plate
block("panel.handle.lower", [DOOR_X - 0.9, 6.4, 66.5], [DOOR_X, 7.6, 74.5], { material: "steel" });
block("panel.handle.upper", [DOOR_X - 0.9, 6.4, 82.5], [DOOR_X, 7.6, 90.5], { material: "steel" });
for (const [i, [y, mat]] of [[-6, "copper"], [-3, "brass"], [0, "chrome"]].entries())
  round({ name: `panel.lamp.${i}`, F: frameOf([DOOR_X, y, 84.2], [-1, 0, 0], [0, 0, 1]), s0: 0, s1: 0.9, r: 0.95, material: mat });
T.plane({
  part: upper,
  o: [DOOR_X, -2, 90],
  u: [0, -1, 0],
  v: [0, 0, -1],
  svg: `<rect x="-3.8" y="-2" width="7.6" height="4" rx="0.5" style="fill:var(--anatomy-shade-0);stroke:none"/><path class="iso-line" data-tone="mid" d="M-3.3 -2H3.3Q3.8 -2 3.8 -1.5V1.5Q3.8 2 3.3 2H-3.3Q-3.8 2 -3.8 1.5V-1.5Q-3.8 -2 -3.3 -2Z"/><path class="iso-line" data-tone="hi" data-free="true" d="M-2.8 0H1.6"/>`,
});
T.plane({ part: lower, o: [DOOR_X, -2, 71], u: [0, -1, 0], v: [0, 0, -1], svg: `<path class="iso-line" data-tone="lo" data-free="true" d="M-3.8 -1.2H2.4M-3.8 0.4H0.8M-3.8 2H1.6"/>` });
// cable from the enclosure bottom, through its gland, down to a junction box on the platter
const GL = [-XP - H2 - 7.6, -6.5];
round({ name: "panel.gland", F: VERT(GL[0], GL[1]), s0: 58.6, s1: 62, r: 1.5, material: "gunmetal", owner: "panel.cable" });
block("panel.junction", [GL[0] - 3.2, GL[1] - 3.2, PZ], [GL[0] + 3.2, GL[1] + 3.2, PZ + 6], { material: "gunmetal", tone: "mid", details: { bevel: 0.3, dots: [[-2.2, -2.2], [2.2, 2.2]].map(([dx, dy]) => ({ at: [PZ + 6, GL[0] + dx, GL[1] + dy], normal: [0, 0, 1], size: 0.36 })) } });
T.tube({ name: "panel.cable", group: S.spin, layer: S.layer, route: [[GL[0], GL[1], 62], [GL[0], GL[1], PZ + 6]], r: 0.7, chunk: 6, gaps: [[0, 3.4]], tone: "hi", material: "rubber" });
// nameplate on the front mid rail
const plate = block("frame.nameplate", [-15, YP + H2, ZM - 5], [-3, YP + H2 + 0.8, ZM + SQ], { r: 0.05, material: "steel", tone: "hi", details: { dots: [[-14, ZM + 2.2], [-4, ZM + 2.2]].map(([x, z]) => ({ at: [z, x, YP + H2 + 0.8], normal: [0, 1, 0], size: 0.34 })) } });
T.plane({ part: plate, o: [-9, YP + H2 + 0.8, ZM - 1], u: [1, 0, 0], v: [0, 0, -1], svg: `<path class="iso-line" data-tone="mid" data-free="true" d="M-4.6 -2.2H3.2M-4.6 -0.6H4.2M-4.6 1H1.4M-4.6 2.6H2.6"/>` });

// ---- dosing pumps on a shelf across the right posts ----
// The dosing shelf stands on its own legs beside the frame (clear of the posts): a shelf bolted
// flat to a post overlaps it on screen where the contact face turns edge-on.
const SX0 = XP + H2 + 1.6;
block("dosing.shelf", [SX0, -13, 37], [SX0 + 12.4, 13, 38.6], { material: "steel", tone: "mid", details: { dots: [-10, 10].map((y) => ({ at: [38.6, SX0 + 10.8, y], normal: [0, 0, 1], size: 0.4 })) } });
for (const y of [-11, 11]) {
  block(`dosing.leg.${y}`, [SX0 + 9.4, y - 1.2, PZ + 1], [SX0 + 11.8, y + 1.2, 37], { material: "steel", tone: "mid" });
  block(`dosing.foot.${y}`, [SX0 + 8.6, y - 2, PZ], [SX0 + 12.6, y + 2, PZ + 1], { material: "steel", details: { dots: [{ at: [PZ + 1, SX0 + 9.2, y - 1.5], normal: [0, 0, 1], size: 0.36 }, { at: [PZ + 1, SX0 + 12, y + 1.5], normal: [0, 0, 1], size: 0.36 }] } });
}
for (const [i, yc] of [-6.5, 6.5].entries()) {
  const side = yc < 0 ? -1 : 1;
  block(`dosing.${i}.body`, [40.2, yc - 4, 38.6], [47.2, yc + 4, 46.8], { material: "gold", tone: "hi", details: { seams: [40.2], bevel: 0.4 } });
  round({ name: `dosing.${i}.knob`, F: frameOf([47.2, yc, 43.6], [1, 0, 0], [0, 0, 1]), s0: 0, s1: 1.4, r: 2.1, material: "gunmetal", details: { ribs: { s0: 0.2, s1: 1.2, count: 24, seams: true, tone: "lo" } } });
  round({ name: `dosing.${i}.head`, F: frameOf([43.4, yc + side * 4, 42.4], [0, side, 0], [0, 0, 1]), s0: 0, s1: 2.2, r: 2.5, material: "chrome", details: { bolts: [{ s: 2.2, r: 1.6, count: 4, size: 0.32 }] } });
}

finish(S, {
  fig: "Fig 1",
  title: "Ultrafiltration skid",
  label: "An ultrafiltration skid on a turntable: twin UF membrane modules in a square-tube frame, a PVC permeate manifold with a ball valve and pressure gauge, a feed header, a control enclosure and two dosing pumps.",
  caption: "Pretreatment: two UF modules strip suspended solids and turbidity before the water reaches RO, boilers or cooling towers.",
  // looked at: the cable's foot sits on the junction box and reads as its own part at these angles
  crowd: [["panel.cable", "pvc.filtrate.out"], ["panel.cable", "frame.cross.x-36"], ["panel.cable", "frame.base.y-18.l"]],
});
export { G };
