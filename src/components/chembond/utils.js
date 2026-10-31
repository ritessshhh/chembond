import { PALETTES } from "./config";
export function clamp(n, t, l) {
  return Math.min(l, Math.max(t, n));
}
export function isValidEmail(n) {
  return /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[a-z]{2,}$/i.test(n.trim());
}
export function formatTime(n) {
  const t = Math.max(0, Math.round(n));
  return Math.floor(t / 60) + ":" + String(t % 60).padStart(2, "0");
}
export function formatNumber(n, t) {
  return n.toLocaleString("en-US", {
    minimumFractionDigits: t,
    maximumFractionDigits: t,
  });
}
export function splitLines(n) {
  return n
    .split(
      `
`,
    )
    .map((t) => t.trim())
    .filter(Boolean);
}
export function splitWords(n) {
  return n.split(/\s+/).filter(Boolean);
}
export function initials(n) {
  const t = splitWords(n);
  return t.length
    ? ((t[0][0] || "") + (t.length > 1 ? t[t.length - 1][0] : "")).toUpperCase()
    : "?";
}
export function nextTabIndex(n, t, l) {
  return t === "ArrowRight" || t === "ArrowDown"
    ? (n + 1) % l
    : t === "ArrowLeft" || t === "ArrowUp"
      ? (n - 1 + l) % l
      : t === "Home"
        ? 0
        : t === "End"
          ? l - 1
          : n;
}
export function stepAtProgress(n, t) {
  return clamp(Math.floor(clamp(n, 0, 1) * t), 0, t - 1);
}
export function localStepProgress(n, t, l) {
  return clamp(n * t - l, 0, 1);
}
export function seededRandom(n) {
  let t = n | 0;
  return function () {
    t = (t + 1831565813) | 0;
    let l = Math.imul(t ^ (t >>> 15), 1 | t);
    return (
      (l = (l + Math.imul(l ^ (l >>> 7), 61 | l)) ^ l),
      ((l ^ (l >>> 14)) >>> 0) / 4294967296
    );
  };
}
export function transcriptTiming(n, t = 2.7, l = 0.6) {
  let r = 0.4;
  return {
    marks: n.map((c) => {
      const s = Math.max(1.4, splitWords(c.text).length / t),
        u = {
          start: r,
          end: r + s,
        };
      return ((r += s + l), u);
    }),
    total: r,
  };
}
export function activeTranscriptLine(n, t) {
  let l = -1;
  for (let r = 0; r < n.length; r++) n[r].start <= t && (l = r);
  return l;
}
export function visibleWordCount(n, t) {
  const l = splitWords(n).length;
  return clamp(Math.ceil(l * clamp(t, 0, 1)), 0, l);
}
export function interpolateMood(n, t, l) {
  if (!n.length) return 0;
  if (l <= t[0].start) return n[0].mood;
  for (let r = 0; r < t.length - 1; r++)
    if (l < t[r + 1].start) {
      const o = clamp((l - t[r].start) / (t[r + 1].start - t[r].start), 0, 1),
        c = o * o * (3 - 2 * o);
      return n[r].mood + (n[r + 1].mood - n[r].mood) * c;
    }
  return n[n.length - 1].mood;
}
export function sentimentPath(n, t, l, r, o, c, s = 60) {
  let u = "",
    d = 0,
    h = c / 2;
  const y = clamp(r, 0, l);
  for (let b = 0; b <= s; b++) {
    const x = Math.min((b / s) * l, y),
      f = interpolateMood(n, t, x);
    if (
      ((d = (x / l) * o),
      (h = c / 2 - f * (c / 2 - 5)),
      (u += (b ? " L" : "M") + d.toFixed(1) + " " + h.toFixed(1)),
      x >= y)
    )
      break;
  }
  return {
    d: u,
    x: d,
    y: h,
  };
}
export function moodLabel(n, labels = ["Frustrated", "Uneasy", "Calmer", "Relieved"]) {
  return n < -0.4 ? labels[0] : n < 0.05 ? labels[1] : n < 0.5 ? labels[2] : labels[3];
}
export function mountainPath(n, t, l, r = 1600, o = 900) {
  const c = seededRandom(n),
    s = c() * 6.283,
    u = 40;
  let d = "M0 " + o;
  for (let h = 0; h <= u; h++) {
    const y = (h / u) * r,
      b =
        t -
        l *
          (0.55 * Math.sin(h * 0.33 + s) +
            0.3 * Math.sin(h * 0.91 + s * 2) +
            0.15 * (c() * 2 - 1));
    d += " L" + y.toFixed(1) + " " + b.toFixed(1);
  }
  return d + " L" + r + " " + o + " Z";
}
export function resolvePalette(n) {
  const t = PALETTES.fog;
  return n
    ? typeof n == "string"
      ? n === "ember"
        ? PALETTES.ember
        : t
      : {
          bg: n.bg || t.bg,
          night: n.night || t.night,
          accent: n.accent || t.accent,
          agent: n.agent || t.agent,
          ridges:
            n.ridges && n.ridges.length >= 6 ? n.ridges.slice(0, 6) : t.ridges,
        }
    : t;
}
