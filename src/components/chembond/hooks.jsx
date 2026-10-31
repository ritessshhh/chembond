"use client";

import * as React from "react";
export const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;
export function useReducedMotion() {
  const [n, t] = React.useState(false);
  return (
    React.useEffect(() => {
      if (typeof window === "undefined" || !window.matchMedia) return;
      const l = window.matchMedia("(prefers-reduced-motion: reduce)"),
        r = () => t(l.matches);
      return (
        r(),
        l.addEventListener("change", r),
        () => l.removeEventListener("change", r)
      );
    }, []),
    n
  );
}
export function useInView(n, t = 0.2) {
  const [l, r] = React.useState(false);
  return (
    React.useEffect(() => {
      const o = n.current;
      if (!o) return;
      if (typeof IntersectionObserver === "undefined") {
        r(true);
        return;
      }
      const c = new IntersectionObserver(([s]) => r(s.isIntersecting), {
        threshold: t,
      });
      return (c.observe(o), () => c.disconnect());
    }, [n, t]),
    l
  );
}
