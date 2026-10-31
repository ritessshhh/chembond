// Deterministic random numbers, so scattered details land in the same place on every build.
export function seededRandom(seed) {
  let t = seed | 0;
  return function () {
    t = (t + 1831565813) | 0;
    let l = Math.imul(t ^ (t >>> 15), 1 | t);
    l = (l + Math.imul(l ^ (l >>> 7), 61 | l)) ^ l;
    return ((l ^ (l >>> 14)) >>> 0) / 4294967296;
  };
}
