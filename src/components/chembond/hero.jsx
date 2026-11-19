"use client";

import * as React from "react";
import { gsap } from "./animation";
import { splitLines } from "./utils";
import { useIsomorphicLayoutEffect, useInView } from "./hooks";
import {
  Icon,
  BrandMark,
  Landscape,
  MagneticButton,
} from "./primitives";
export function HeroConversation({
  scenarios,
  brand,
  reduced,
  liveStat,
  onNav,
}) {
  const [scenarioIndex, setScenarioIndex] = React.useState(0);
  const [hovered, setHovered] = React.useState(false);
  const [focused, setFocused] = React.useState(false);
  const [manual, setManual] = React.useState(false);
  const chatRef = React.useRef(null);
  const cycleRef = React.useRef(null);
  const inView = useInView(chatRef, 0.15);
  const scenario = scenarios[scenarioIndex];

  // Revealing a message must never depend on the carousel's pause state.
  useIsomorphicLayoutEffect(() => {
    const chat = chatRef.current;
    const context = gsap.context(() => {
      if (!reduced) {
        gsap.fromTo(chat.querySelectorAll(".cnl-b, .cnl-voice"),
          { opacity: 0, y: 8 },
          { opacity: 1, y: 0, duration: 0.35, stagger: 0.06, clearProps: "opacity,transform" });
      }
      chat.style.setProperty("--cnl-cp", manual || reduced ? "1" : "0");
      if (!manual && !reduced) {
        cycleRef.current = gsap.to(chat, {
          "--cnl-cp": 1, duration: 9, ease: "none", paused: true,
          onComplete: () => setScenarioIndex((index) => (index + 1) % scenarios.length),
        });
      }
    }, chat);
    return () => { context.revert(); cycleRef.current = null; };
  }, [scenarioIndex, scenarios.length, manual, reduced]);

  React.useEffect(() => {
    if (hovered || focused || !inView) cycleRef.current?.pause();
    else cycleRef.current?.resume();
  }, [hovered, focused, inView, scenarioIndex, manual, reduced]);

  return (
    <div
      className="cnl-chat" ref={chatRef} data-chat=""
      onPointerEnter={(event) => { if (event.pointerType === "mouse") setHovered(true); }}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}
    >
      {liveStat ? <p className="cnl-live"><b>{liveStat.value}</b>{" " + liveStat.label}</p> : null}
      <div className="cnl-b cnl-b-alert" data-depth="1.4">
        <span className="cnl-b-dot" aria-hidden="true" />
        <p>{scenario.alert}</p>
      </div>
      <div className="cnl-b cnl-b-agent" data-depth="0.8">
        <div className="cnl-b-in">
          <span className="cnl-b-dot" aria-hidden="true" />
          <div>
            <p className="cnl-b-text">{scenario.reply}</p>
            {scenario.replyLink ? (
              <a className="cnl-b-link" href={scenario.replyLink.href}
                onClick={(event) => onNav(scenario.replyLink.href, event)}>
                {scenario.replyLink.label}
              </a>
            ) : null}
          </div>
        </div>
      </div>
      <div className="cnl-voice" data-depth="0.4">
        <span className="cnl-eq" aria-hidden="true"><i /><i /><i /><i /></span>
        <span>{scenario.voice}</span>
      </div>
      <p className="cnl-powered">Handled by <BrandMark size={14} /><b>{brand}</b></p>
      {scenarios.length > 1 ? (
        <div className="cnl-scenes" role="group" aria-label="Scenarios">
          {scenarios.map((item, index) => (
            <button key={item.label} className="cnl-scene" aria-pressed={index === scenarioIndex}
              onClick={() => { setManual(true); setScenarioIndex(index); }}>
              {item.label}<i aria-hidden="true" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function Hero({
  announcement,
  title,
  subtitle,
  primary,
  call,
  onPrimary,
  image,
  tones,
  height,
  scenarios,
  brand,
  reduced,
  liveStat,
  onNav,
}) {
  const titleLines = splitLines(title);
  return (
    <section className="cnl-hero" data-sec="top">
      <div className="cnl-hero-copy">
        {announcement ? (
          <a
            className="cnl-badge"
            data-intro=""
            href={announcement.href || "#"}
            onClick={(j) => onNav(announcement.href, j)}
          >
            <span className="cnl-badge-dot" aria-hidden="true" />
            <span>{announcement.label}</span>
            <Icon name="chev" size={12} stroke={2} />
          </a>
        ) : null}
        <h1 className="cnl-title" aria-label={titleLines.join(" ")}>
          {titleLines.map((j, C) => (
            <span key={C} className="cnl-line" aria-hidden="true">
              <span className="cnl-line-in" data-line="">
                {j}
              </span>
            </span>
          ))}
        </h1>
        <p className="cnl-sub" data-intro="">
          {subtitle}
        </p>
        <div className="cnl-hero-cta" data-intro="">
          <MagneticButton
            label={primary.label}
            href={primary.href}
            reduced={reduced}
            onClick={(j) => {
              primary.href
                ? onNav(primary.href, j)
                : (j.preventDefault(), onPrimary());
            }}
          />
          {call && (
            <MagneticButton
              label={call.label}
              href={call.href}
              tone="light"
              reduced={reduced}
            />
          )}
        </div>
      </div>
      <div className="cnl-hero-stage" data-hero-stage="">
        <Landscape
          className="cnl-hero-vista"
          src={image}
          tones={tones}
          eager
          style={{
            height: "clamp(460px, calc(" + height + " * 0.66), 860px)",
          }}
        >
          <HeroConversation
            scenarios={scenarios}
            brand={brand}
            reduced={reduced}
            liveStat={liveStat}
            onNav={onNav}
          />
        </Landscape>
      </div>
    </section>
  );
}
export function CustomerWordmark({ logo }) {
  const t = logo.color || "currentColor";
  if (logo.src)
    return (
      <img
        className="cnl-logo-img"
        src={logo.src}
        alt={logo.name}
        loading="lazy"
      />
    );
  switch (logo.style) {
    case "script":
      return (
        <span
          className="cnl-wm cnl-wm-script"
          style={{
            color: t,
          }}
        >
          {logo.name}
          <svg
            className="cnl-svg"
            width="74"
            height="10"
            viewBox="0 0 74 10"
            aria-hidden="true"
          >
            <path
              d="M2 7c18-5 44-7 70-3"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </svg>
        </span>
      );
    case "badge":
      return (
        <span
          className="cnl-wm cnl-wm-badge"
          style={{
            color: t,
          }}
        >
          <i
            style={{
              background: t,
            }}
          >
            <svg
              className="cnl-svg"
              width="14"
              height="14"
              viewBox="0 0 14 14"
              aria-hidden="true"
            >
              <path
                d="M3 11 11 3M7 11l4-4"
                stroke="#fff"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </i>
          {logo.name.toUpperCase()}
        </span>
      );
    case "heavy":
      return (
        <span
          className="cnl-wm cnl-wm-heavy"
          style={{
            color: logo.color,
          }}
        >
          {logo.name}
        </span>
      );
    case "round":
      return (
        <span
          className="cnl-wm cnl-wm-round"
          style={{
            color: t,
          }}
        >
          {logo.name}
        </span>
      );
    case "mono":
      return (
        <span
          className="cnl-wm cnl-wm-mono"
          style={{
            color: t,
          }}
        >
          <svg
            className="cnl-svg"
            width="20"
            height="20"
            viewBox="0 0 20 20"
            aria-hidden="true"
          >
            <path
              d="M10 1 19 10 10 19 1 10z"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            />
            <path d="M10 6v8M6 10h8" stroke="currentColor" strokeWidth="2" />
          </svg>
          {logo.name.toUpperCase()}
        </span>
      );
    default:
      return (
        <span
          className="cnl-wm cnl-wm-serif"
          style={{
            color: t,
          }}
        >
          {logo.name}
        </span>
      );
  }
}
export function CustomerLogos({ logos, label }) {
  return (
    <section className="cnl-logos" data-sec="customers" aria-label="Customers">
      {label ? (
        <p className="cnl-logos-label" data-reveal="">
          {label}
        </p>
      ) : null}
      <div className="cnl-marquee" data-reveal="">
        <ul className="cnl-track">
          {logos.concat(logos).map((l, r) => (
            <li
              key={r}
              className="cnl-logo"
              aria-hidden={r >= logos.length ? true : undefined}
              title={l.name}
            >
              <CustomerWordmark logo={l} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
