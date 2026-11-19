"use client";

import * as React from "react";
import { splitLines } from "./utils";
import { ProjectMap } from "./project-map";
import { ServicesSwap } from "./services-swap";
import { Icon } from "./primitives";

// Sections the template doesn't have, built from its own type and spacing,
// so the old site's services, projects and company details all carry over.

function Heading({ kicker, title, text, align = "center" }) {
  return (
    <div className={align === "center" ? "cnl-sec-head" : "cnl-sec-head is-left"}>
      {kicker ? (
        <p className="cnl-kicker" data-reveal="">
          {kicker}
        </p>
      ) : null}
      <h2 className="cnl-h2" data-reveal="">
        {splitLines(title).map((line, i) => (
          <span key={i}>{line}</span>
        ))}
      </h2>
      {text ? (
        <p className="cnl-sec-text" data-reveal="">
          {text}
        </p>
      ) : null}
    </div>
  );
}

export function ServicesSection({ data, reduced }) {
  return (
    <section className="cnl-svc" data-sec="services" aria-label={data.kicker}>
      <ServicesSwap items={data.items} reduced={reduced}>
        <Heading kicker={data.kicker} title={data.title} text={data.text} align="left" />
      </ServicesSwap>
    </section>
  );
}

export function ProjectsSection({ data }) {
  return (
    <section className="cnl-work" data-sec="projects" aria-label={data.kicker}>
      <ProjectMap projects={data.items}>
        <Heading kicker={data.kicker} title={data.title} text={data.text} align="left" />
      </ProjectMap>
    </section>
  );
}

export function AboutSection({ data, company }) {
  return (
    <section className="cnl-about" data-sec="about" aria-label={data.kicker}>
      <Heading kicker={data.kicker} title={data.title} align="left" />
      <div className="cnl-about-body">
        {data.paragraphs.map((p) => (
          <p key={p.slice(0, 24)} data-reveal="">
            {p}
          </p>
        ))}
        <ul className="cnl-pillars" data-reveal="">
          {data.pillars.map((p) => (
            <li key={p.title}>
              <b>{p.title}</b>
              <span>{p.text}</span>
            </li>
          ))}
        </ul>
        <div className="cnl-about-contact" data-reveal="">
          <div className="cnl-contact-identity">
            <p className="cnl-contact-eyebrow">Your point of contact</p>
            <h3>{company.contactPerson}</h3>
          </div>
          <div className="cnl-contact-actions">
            <a className="cnl-contact-email" href={"mailto:" + company.email}
              aria-label={`Email ${company.contactPerson} at ${company.email}`} title={company.email}>
              <Icon name="mail" size={15} /><span>Email</span>
            </a>
            <a className="cnl-contact-phone" href={company.phoneHref} aria-label={`Call ${company.contactPerson}`}>
              <Icon name="phone" size={15} /><span>Call</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
