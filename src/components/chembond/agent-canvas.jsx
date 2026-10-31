"use client";

import * as React from "react";
import { gsap, ScrollTrigger } from "./animation";
import { splitLines, splitWords } from "./utils";
import { useIsomorphicLayoutEffect } from "./hooks";
import { EquipmentStage } from "./anatomy/equipment-stage";
import { BrandMark } from "./primitives";

/*
  Template "Agent Canvas" → the equipment ChemBond builds, as turning isometric models
  (built from site photos by anatomy/*.mjs). The pinned scroll and step list are the
  template's; the right-hand window is a model card whose models spin in, turn with
  the scroll and spin away.
*/
export function AgentCanvas({ data, reduced }) {
  const steps = data.steps,
    stepCount = steps.length,
    models = React.useMemo(() => steps.map((s, i) => ({ ...s.model, fig: "Fig " + (i + 1) })), [steps]),
    panelId = "cnl" + React.useId().replace(/[^a-zA-Z0-9]/g, ""),
    [activeStep, setActiveStep] = React.useState(0),
    [pinned, setPinned] = React.useState(false),
    sectionRef = React.useRef(null),
    pinRef = React.useRef(null),
    stageRef = React.useRef(null),
    scrollTriggerRef = React.useRef(null);

  useIsomorphicLayoutEffect(() => {
    const section = sectionRef.current,
      pin = pinRef.current;
    if (!section || !pin) return;
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px) and (min-height: 640px)", () => {
      setPinned(true);
      const st = ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: () => "+=" + Math.round(window.innerHeight * stepCount * 0.75),
        pin,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        // The stage smooths this progress and drives the models, the step bars (--cnl-sp)
        // and the active step from it each frame, so all three move together.
        onUpdate: (self) => stageRef.current?.progress(self.progress),
      });
      scrollTriggerRef.current = st;
      stageRef.current?.progress(st.progress);
      return () => {
        scrollTriggerRef.current = null;
        setPinned(false);
        section.style.removeProperty("--cnl-sp");
        stageRef.current?.unpin();
      };
    });
    return () => mm.revert();
  }, [stepCount]);

  const selectStep = (index) => {
    const st = scrollTriggerRef.current;
    if (st) {
      const top = st.start + (st.end - st.start) * ((index + 0.5) / stepCount);
      window.scrollTo({ top, behavior: reduced ? "auto" : "smooth" });
      return;
    }
    setActiveStep(index);
  };
  const headingLines = splitLines(data.heading || "");

  return (
    <React.Fragment>
      {data.heading ? (
        <section className="cnl-way">
          {data.kicker ? (
            <p className="cnl-kicker" data-reveal="">
              {data.kicker}
            </p>
          ) : null}
          <h2 className="cnl-h2" data-scrub="">
            {headingLines.map((line, i) => (
              <span key={i}>
                {splitWords(line).map((word, j) => (
                  <React.Fragment key={j}>
                    <span data-word="">{word}</span>{" "}
                  </React.Fragment>
                ))}
              </span>
            ))}
          </h2>
        </section>
      ) : null}
      <section ref={sectionRef} className={"cnl-canvas" + (pinned ? " is-pinned" : "")} data-sec="product">
        <div ref={pinRef} className="cnl-canvas-pin">
          <div className="cnl-canvas-copy">
            <div className="cnl-canvas-name" data-reveal="">
              <span className="cnl-equipment-brand" aria-hidden="true"><BrandMark size={34} /></span>
              <h3>{data.title}</h3>
            </div>
            <p className="cnl-canvas-text" data-reveal="">
              {data.text}
            </p>
            <ol className="cnl-steps" data-reveal="">
              {steps.map((s, i) => (
                <li key={s.title} className={i === activeStep ? "is-on" : ""}>
                  <span className="cnl-step-bar" aria-hidden="true">
                    <i />
                  </span>
                  <button
                    className="cnl-step-btn"
                    aria-expanded={i === activeStep}
                    aria-controls={panelId + "-models"}
                    onClick={() => selectStep(i)}
                  >
                    <span className="cnl-step-num">{String(i + 1).padStart(2, "0")}</span>
                    {s.title}
                  </button>
                  <div className="cnl-step-body">
                    <div>
                      <p>{s.text}</p>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div id={panelId + "-models"} className="cb-equip-wrap">
            <EquipmentStage
              ref={stageRef}
              models={models}
              activeStep={activeStep}
              onStep={setActiveStep}
              barHost={sectionRef}
              reduced={reduced}
              hint={pinned ? "Scroll or drag to turn" : "Drag to turn"}
            />
          </div>
          <p className="cnl-mobile-model-caption" aria-live="polite">{steps[activeStep].text}</p>
        </div>
      </section>
    </React.Fragment>
  );
}
