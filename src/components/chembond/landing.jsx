"use client";

import * as React from "react";
import { gsap, ScrollTrigger } from "./animation";
import {
  COMPANY,
  IMAGES,
  NAV,
  HERO,
  SCENARIOS,
  LOGOS,
  LOGOS_LABEL,
  PROGRAM,
  CALL,
  SERVICES,
  STATS,
  INDUSTRIES,
  PROJECTS,
  ABOUT,
  CTA,
  INTERESTS,
  FOOTER,
} from "./config";
import { resolvePalette } from "./utils";
import { useIsomorphicLayoutEffect, useReducedMotion } from "./hooks";
import { Navigation } from "./navigation";
import { Hero, CustomerLogos } from "./hero";
import { AgentCanvas } from "./agent-canvas";
import { CallPlayer } from "./call-player";
import { ServicesSection, ProjectsSection, AboutSection } from "./sections";
import {
  Statistics,
  Industries,
  ContactSection,
  Footer,
  ContactDialog,
} from "./closing-sections";

export function ChemBondLanding({ palette = "ember", scheme = "auto", height = "100svh" }) {
  const colors = resolvePalette(palette),
    reducedMotion = useReducedMotion(),
    rootRef = React.useRef(null),
    [dialog, setDialog] = React.useState(null),
    openDialog = React.useCallback((email) => setDialog({ email: email || "" }), []),
    navigate = React.useCallback(
      (p, N) => {
        if (!p || p.charAt(0) !== "#") return;
        const P = rootRef.current,
          U = P && P.querySelector('[data-sec="' + p.slice(1) + '"]');
        U &&
          (N && N.preventDefault(),
          U.scrollIntoView({
            behavior: reducedMotion ? "auto" : "smooth",
            block: "start",
          }));
      },
      [reducedMotion],
    );

  // Intro timeline, hero parallax, image reveals, word scrubs and scroll reveals.
  useIsomorphicLayoutEffect(() => {
    const p = rootRef.current;
    if (!p) return;
    const N = (W) => {
        let M = 0,
          X = W;
        for (; X; ) ((M += X.offsetTop), (X = X.offsetParent));
        return M;
      },
      P = gsap.context(() => {
        const W = gsap.matchMedia();
        (W.add("(min-width: 761px) and (prefers-reduced-motion: no-preference)", () => {
          const M = gsap.utils.selector(p);
          gsap
            .timeline({ defaults: { ease: "expo.out" } })
            .from(M(".cnl-nav"), {
              y: -24,
              autoAlpha: 0,
              duration: 1,
              clearProps: "transform,opacity,visibility",
            })
            .from(M("[data-line]"), { yPercent: 115, rotate: 2.5, duration: 1.3, stagger: 0.1 }, 0.1)
            .from(
              M(".cnl-hero-copy [data-intro]"),
              { y: 18, autoAlpha: 0, duration: 1.1, stagger: 0.08 },
              0.3,
            )
            .from(
              M("[data-hero-stage]"),
              { y: 110, autoAlpha: 0, scale: 0.94, duration: 1.6 },
              0.35,
            );
          const E = p.querySelector(".cnl-hero-vista");
          if (E) {
            const te = {
              start: 0,
              end: () => Math.max(220, N(E) - window.innerHeight * 0.08),
              scrub: 0.6,
            };
            (gsap.to(E, { "--cnl-in": "0px", "--cnl-r": "0px", ease: "none", scrollTrigger: te }),
              gsap.fromTo(
                E.querySelector("[data-vista-media]"),
                { scale: 1.16 },
                { scale: 1, ease: "none", scrollTrigger: te },
              ),
              gsap.to(E.querySelector("[data-chat]"), {
                y: -50,
                ease: "none",
                scrollTrigger: { trigger: E, start: "top 40%", end: "bottom top", scrub: true },
              }));
            const ae = E.querySelector("[data-vista-drift]"),
              le = gsap.quickTo(ae, "x", { duration: 1.2, ease: "power3.out" }),
              a = gsap.quickTo(ae, "y", { duration: 1.2, ease: "power3.out" }),
              m = Array.from(E.querySelectorAll("[data-depth]")),
              w = (R) => {
                if (R.pointerType !== "mouse") return;
                const V = E.getBoundingClientRect(),
                  Q = (R.clientX - V.left) / V.width - 0.5,
                  G = (R.clientY - V.top) / V.height - 0.5;
                (le(Q * -26),
                  a(G * -16),
                  m.forEach((de) => {
                    const pe = Number(de.dataset.depth || 1);
                    gsap.to(de, {
                      xPercent: Q * pe * 3,
                      yPercent: G * pe * 4,
                      duration: 1,
                      ease: "power3.out",
                      overwrite: "auto",
                    });
                  }));
              };
            return (E.addEventListener("pointermove", w), () => E.removeEventListener("pointermove", w));
          }
        }),
          W.add("(min-width: 761px) and (prefers-reduced-motion: no-preference)", () => {
            (Array.from(p.querySelectorAll(".cnl-vista"))
              .filter((E) => !E.classList.contains("cnl-hero-vista"))
              .forEach((E) => {
                const te = E.closest(".cnl-canvas-pin"),
                  ae = E.classList.contains("cnl-cta-vista");
                (gsap.fromTo(
                  E,
                  {
                    clipPath: ae
                      ? "inset(12% 9% 12% 9% round 40px)"
                      : "inset(7% 5% 7% 5% round 28px)",
                  },
                  {
                    clipPath: "inset(0% 0% 0% 0% round 14px)",
                    ease: "none",
                    scrollTrigger: {
                      trigger: E,
                      start: "top 96%",
                      end: ae ? "top 25%" : "top 45%",
                      scrub: 0.5,
                      pinnedContainer: te || undefined,
                    },
                  },
                ),
                  gsap.fromTo(
                    E.querySelector("[data-vista-media]"),
                    { yPercent: -6 },
                    {
                      yPercent: 6,
                      ease: "none",
                      scrollTrigger: {
                        trigger: E,
                        start: "top bottom",
                        end: "bottom top",
                        scrub: true,
                        pinnedContainer: te || undefined,
                      },
                    },
                  ));
              }),
              Array.from(p.querySelectorAll("[data-scrub]")).forEach((E) => {
                gsap.fromTo(
                  E.querySelectorAll("[data-word]"),
                  { opacity: 0.13 },
                  {
                    opacity: 1,
                    stagger: 0.12,
                    ease: "none",
                    scrollTrigger: { trigger: E, start: "top 85%", end: "top 40%", scrub: true },
                  },
                );
              }));
            const M = Array.from(p.querySelectorAll("[data-reveal]"));
            (gsap.set(M, { autoAlpha: 0, y: 28 }),
              ScrollTrigger.batch(M, {
                start: "top 90%",
                once: true,
                onEnter: (E) =>
                  gsap.to(E, {
                    autoAlpha: 1,
                    y: 0,
                    duration: 1.1,
                    ease: "expo.out",
                    stagger: 0.08,
                    overwrite: true,
                  }),
              }));
            const X = p.querySelector("[data-foot-word]");
            X &&
              gsap.fromTo(
                X,
                { yPercent: 70 },
                {
                  yPercent: 0,
                  ease: "none",
                  scrollTrigger: {
                    trigger: X.parentElement,
                    start: "top bottom",
                    end: "bottom bottom",
                    scrub: true,
                  },
                },
              );
          }));
      }, p),
      U = requestAnimationFrame(() => ScrollTrigger.refresh()),
      O = () => ScrollTrigger.refresh();
    return (
      window.addEventListener("load", O),
      () => {
        (cancelAnimationFrame(U), window.removeEventListener("load", O), P.revert());
      }
    );
  }, []);

  const themeStyles = {
    "--cnl-day": colors.bg,
    "--cnl-night-bg": colors.night,
    "--cnl-accent": colors.accent,
    "--cnl-agent": colors.agent,
  };
  const call = { label: "Press to call", href: COMPANY.phoneHref };

  return (
    <div ref={rootRef} className="cnl-root" data-scheme={scheme} style={themeStyles}>
      <Navigation
        brand={COMPANY.brand}
        nav={NAV}
        login={call}
        action={{ label: HERO.primaryAction.label }}
        onAction={() => openDialog()}
        onNav={navigate}
        reduced={reducedMotion}
      />
      <main>
        <Hero
          announcement={HERO.announcement}
          title={HERO.title}
          subtitle={HERO.subtitle}
          primary={HERO.primaryAction}
          call={call}
          onPrimary={() => openDialog()}
          image={IMAGES.hero}
          tones={colors.ridges}
          height={height}
          scenarios={SCENARIOS}
          brand={COMPANY.brand}
          reduced={reducedMotion}
          liveStat={HERO.liveStat}
          onNav={navigate}
        />
        <CustomerLogos logos={LOGOS} label={LOGOS_LABEL} />
        <AgentCanvas data={PROGRAM} reduced={reducedMotion} />
        <CallPlayer
          kicker={CALL.kicker}
          title={CALL.title}
          text={CALL.text}
          data={CALL.data}
          image={IMAGES.call}
          tones={colors.ridges}
          reduced={reducedMotion}
          brand={COMPANY.brand}
        />
        <ServicesSection data={SERVICES} reduced={reducedMotion} />
        <Statistics kicker={STATS.kicker} title={STATS.title} items={STATS.items} reduced={reducedMotion} />
        <Industries kicker={INDUSTRIES.kicker} items={INDUSTRIES.items} />
        <ProjectsSection data={PROJECTS} />
        <AboutSection data={ABOUT} company={COMPANY} />
        <ContactSection
          data={CTA}
          image={IMAGES.cta}
          tones={colors.ridges}
          phone={call}
          onTalk={openDialog}
          reduced={reducedMotion}
        />
      </main>
      <Footer
        brand={COMPANY.brand}
        legalName={COMPANY.legalName}
        dealers={COMPANY.dealers}
        data={FOOTER}
        onNav={navigate}
      />
      {dialog ? (
        <ContactDialog
          company={COMPANY}
          interests={INTERESTS}
          initialEmail={dialog.email}
          onClose={() => setDialog(null)}
        />
      ) : null}
    </div>
  );
}
