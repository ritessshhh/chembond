const DATA = __DATA__;
const stage = document.querySelector(".cb-stage");
const readout = document.querySelector("[data-readout]");
const still = matchMedia("(prefers-reduced-motion: reduce)");
let angle = 0;
let target = 0;
let frame = 0;
let last = 0;
let touring = !still.matches;
let idle = 0;
let own = false;
const show = (v) => {
  const text = `${(((v % 360) + 360) % 360).toFixed(0)}°`;
  if (readout && readout.textContent !== text) readout.textContent = text;
  stage.setAttribute("aria-valuenow", String(Math.round(((v % 360) + 360) % 360)));
};
const controller = TURN.mount(stage, DATA, {
  onHold: () => {
    touring = false;
    clearTimeout(idle);
  },
  onFrame: (c) => {
    if (!own) angle = target = c.values.spin ?? 0;
    show(c.values.spin ?? 0);
  },
});
const tick = (now) => {
  const dt = Math.min(0.05, (now - (last || now)) / 1000);
  last = now;
  if (touring) target += dt * 14;
  angle += (target - angle) * (1 - Math.exp(-dt / 0.18));
  own = true;
  controller.set({ spin: angle });
  own = false;
  frame = Math.abs(target - angle) > 0.01 || touring ? requestAnimationFrame(tick) : 0;
};
const run = () => {
  if (!frame) {
    last = 0;
    frame = requestAnimationFrame(tick);
  }
};
const hold = () => {
  touring = false;
  clearTimeout(idle);
  idle = setTimeout(() => {
    touring = !still.matches;
    run();
  }, 3600);
};
let drag = null;
stage.addEventListener("pointerdown", (e) => {
  drag = { x: e.clientX, a: target };
  stage.setPointerCapture(e.pointerId);
  hold();
});
stage.addEventListener("pointermove", (e) => {
  if (!drag) return;
  target = drag.a + (e.clientX - drag.x) * 0.6;
  run();
});
stage.addEventListener("pointerup", () => (drag = null));
stage.addEventListener("keydown", (e) => {
  if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
  e.preventDefault();
  hold();
  target += e.key === "ArrowRight" ? 15 : -15;
  run();
});
new IntersectionObserver(([entry]) => (entry.isIntersecting ? run() : (cancelAnimationFrame(frame), (frame = 0)))).observe(stage);
