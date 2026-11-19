"use client";

import * as React from "react";
import HCaptcha from "@hcaptcha/react-hcaptcha";
import { gsap } from "./animation";
import { isValidEmail, formatTime, formatNumber, splitLines, splitWords } from "./utils";
import { useIsomorphicLayoutEffect } from "./hooks";
import { Icon, BrandMark, Landscape, MagneticButton } from "./primitives";

export function Statistics({ kicker, title, items, reduced }) {
  const statsRef = React.useRef(null),
    formatStat = (s, u) =>
      s.clock
        ? formatTime(u)
        : (s.prefix || "") + formatNumber(u, s.decimals || 0) + (s.suffix || "");
  return (
    useIsomorphicLayoutEffect(() => {
      const s = statsRef.current;
      if (!s || reduced) return;
      const u = Array.from(s.querySelectorAll("[data-num]")),
        d = gsap.context(() => {
          u.forEach((h, y) => {
            const b = items[y];
            if (!b) return;
            const x = { v: b.from != null ? b.from : 0 };
            ((h.textContent = formatStat(b, x.v)),
              gsap.to(x, {
                v: b.value,
                duration: b.from != null ? 2.6 : 2.2,
                ease: b.from != null ? "power2.inOut" : "power3.out",
                delay: y * 0.12,
                onUpdate: () => {
                  h.textContent = formatStat(b, x.v);
                },
                scrollTrigger: { trigger: s, start: "top 80%", once: true },
              }));
          });
        }, s);
      return () => {
        d.revert();
        u.forEach((h, y) => {
          const b = items[y];
          b && (h.textContent = formatStat(b, b.value));
        });
      };
    }, [JSON.stringify(items), reduced]),
    (
      <section className="cnl-stats" aria-label={kicker || "Numbers"}>
        <div className="cnl-stats-head">
          <div>
            {kicker ? (
              <p className="cnl-kicker" data-reveal="">
                {kicker}
              </p>
            ) : null}
            {title ? (
              <h2 className="cnl-h2" data-reveal="">
                {title}
              </h2>
            ) : null}
          </div>
        </div>
        <div className="cnl-stat-grid" ref={statsRef}>
          {items.map((s, u) => (
            <div key={u} className="cnl-stat" data-reveal="">
              <small>{s.note || ""}</small>
              <b data-num="">{formatStat(s, s.value)}</b>
              <span>{s.label}</span>
            </div>
          ))}
        </div>
      </section>
    )
  );
}

// Template testimonials → industries we serve. Same rotating layout; no invented quotes.
export function Industries({ kicker, items }) {
  const [selectedIndex, setSelectedIndex] = React.useState(0),
    item = items[selectedIndex] || items[0];
  return item ? (
    <section className="cnl-quotes" data-sec="industries" aria-label={kicker || "Industries"}>
      <div>
        {kicker ? (
          <p className="cnl-kicker" data-reveal="">
            {kicker}
          </p>
        ) : null}
        <p key={selectedIndex} className="cnl-quote is-plain" data-reveal="" aria-live="polite">
          {splitWords(item.text).map((c, s) => (
            <React.Fragment key={s}>
              <span style={{ animationDelay: s * 22 + "ms" }}>{c}</span>{" "}
            </React.Fragment>
          ))}
        </p>
        <p key={"c" + selectedIndex} className="cnl-cite">
          <b>{item.title}</b>
          {" · "}
          {item.meta}
        </p>
      </div>
      <div className="cnl-people" data-reveal="">
        {items.map((c, s) => (
          <button
            key={c.title}
            className="cnl-person"
            aria-current={s === selectedIndex}
            onClick={() => setSelectedIndex(s)}
          >
            <span className="cnl-avatar cnl-ind-ico" aria-hidden="true">
              <Icon name={c.icon} size={16} />
            </span>
            <span>
              <b>{c.title}</b>
              <span>{c.meta}</span>
            </span>
            <i
              aria-hidden="true"
              onAnimationEnd={() => setSelectedIndex((u) => (u + 1) % items.length)}
            />
          </button>
        ))}
      </div>
    </section>
  ) : null;
}

export function ContactSection({ data, image, tones, phone, onTalk, reduced }) {
  const titleLines = splitLines(data.title);
  return (
    <section className="cnl-cta" data-sec="talk">
      <Landscape className="cnl-cta-vista" src={image} tones={tones}>
        <div className="cnl-cta-in">
          {data.kicker ? (
            <p className="cnl-kicker" data-reveal="">
              {data.kicker}
            </p>
          ) : null}
          <h2 className="cnl-h2" data-reveal="">
            {titleLines.map((x, f) => (
              <span key={f}>{x}</span>
            ))}
          </h2>
          {data.text ? (
            <p className="cnl-sec-text" data-reveal="">
              {data.text}
            </p>
          ) : null}
          <div className="cnl-cta-action" data-reveal="">
            <MagneticButton
              label={data.action || "Get a quote"}
              onClick={() => onTalk()}
              tone="light"
              size="lg"
              reduced={reduced}
            />
          </div>
          <p className="cnl-form-msg cnl-call-option">
            <span>Rather call?</span>
            <a href={phone.href}><Icon name="phone" size={14} />{phone.label}</a>
          </p>
          {data.assurances && data.assurances.length ? (
            <ul className="cnl-assure">
              {data.assurances.map((x) => (
                <li key={x}>
                  <Icon name="shield" size={12} />
                  {x}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </Landscape>
    </section>
  );
}

export function Footer({ brand, legalName, dealers, logo, data, onNav }) {
  return (
    <footer className="cnl-foot" data-sec="company">
      <div className="cnl-foot-top">
        <div className="cnl-foot-brand">
          <span className="cnl-brand">
            {logo || <BrandMark size={34} />}
            <span>{brand}</span>
          </span>
          {data.tagline ? <p>{data.tagline}</p> : null}
          {data.status ? <span className="cnl-status">{data.status}</span> : null}
        </div>
        {(data.columns || []).map((o) => (
          <div key={o.title} className="cnl-foot-col">
            <h4>{o.title}</h4>
            <ul>
              {o.links.map((c) => (
                <li key={c.label}>
                  {c.href ? (
                    <a href={c.href} onClick={(s) => onNav(c.href, s)}>
                      {c.label}
                    </a>
                  ) : (
                    <span className="cnl-foot-text">{c.label}</span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="cnl-foot-word">
        <span data-foot-word="">
          {/* eslint-disable-next-line @next/next/no-img-element -- static export, already sized */}
          <img src="/images/logo/chembond-wordmark.png" alt={legalName} width={2560} height={199} decoding="async" draggable={false} />
        </span>
      </div>
      <div className="cnl-foot-bottom">
        <span>
          {"© "}
          {new Date().getFullYear()} {legalName}
        </span>
        {dealers && dealers.length ? (
          <span>{"Authorised dealer: " + dealers.join(" and ")}</span>
        ) : null}
      </div>
    </footer>
  );
}

// Web3Forms access key (public by design). Set WEB3FORM_KEY in .env locally and in the host's
// environment; next.config.ts passes it to the browser. Without it the form falls back to mailto.
const WEB3FORMS_KEY = (process.env.WEB3FORM_KEY || "").trim();
// Web3Forms' shared hCaptcha site key; verification happens on their server.
const HCAPTCHA_SITE_KEY = "50b2fe65-b00b-4b9e-ad62-3ba471098be2";

// Quote request: posts to Web3Forms, which emails it to the company inbox with the visitor's
// address as reply-to.
export function ContactDialog({ company, interests, initialEmail, onClose }) {
  const [form, setForm] = React.useState({
      name: "",
      email: initialEmail || "",
      company: "",
      phone: "",
      interest: interests[0] || "",
      message: "",
    }),
    [submitted, setSubmitted] = React.useState(false),
    [status, setStatus] = React.useState("idle"),
    [submitError, setSubmitError] = React.useState(""),
    [captchaToken, setCaptchaToken] = React.useState(""),
    [captchaError, setCaptchaError] = React.useState(""),
    [captchaAttempt, setCaptchaAttempt] = React.useState(0),
    [captchaSize, setCaptchaSize] = React.useState(null),
    captchaSizeRef = React.useRef(null),
    [botcheck, setBotcheck] = React.useState(false),
    captchaRef = React.useRef(null),
    captchaRegionRef = React.useRef(null),
    captchaOpenRef = React.useRef(false),
    sendingRef = React.useRef(false),
    dialogRef = React.useRef(null),
    previousFocusRef = React.useRef(null);
  React.useEffect(() => {
    previousFocusRef.current = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const initialFocus = window.matchMedia("(max-width: 760px)").matches
      ? "#cnl-dlg-t" : "input[name='name']";
    dialogRef.current?.querySelector(initialFocus)?.focus({ preventScroll: true });
    return () => {
      document.body.style.overflow = previousOverflow;
      previousFocusRef.current?.focus?.({ preventScroll: true });
    };
  }, []);
  React.useEffect(() => {
    const region = captchaRegionRef.current;
    if (!region) return;
    const observer = new ResizeObserver(([entry]) => {
      if (!entry.contentRect.width) return;
      const size = entry.contentRect.width < 304 ? "compact" : "normal";
      if (size === captchaSizeRef.current) return;
      captchaSizeRef.current = size;
      setCaptchaToken("");
      setCaptchaSize(size);
      captchaOpenRef.current = false;
    });
    observer.observe(region);
    return () => observer.disconnect();
  }, []);
  React.useEffect(() => {
    const overlay = dialogRef.current?.parentElement;
    const viewport = window.visualViewport;
    if (!overlay || !viewport) return;
    const fitViewport = () => {
      overlay.style.setProperty("--cnl-dialog-height", `${viewport.height}px`);
      overlay.style.setProperty("--cnl-dialog-top", `${viewport.offsetTop}px`);
    };
    fitViewport();
    viewport.addEventListener("resize", fitViewport);
    viewport.addEventListener("scroll", fitViewport);
    return () => {
      viewport.removeEventListener("resize", fitViewport);
      viewport.removeEventListener("scroll", fitViewport);
    };
  }, []);
  const handleKeyDown = (v) => {
      if (captchaOpenRef.current) return;
      if (v.key === "Escape") {
        v.stopPropagation();
        onClose();
      }
      if (v.key === "Tab" && dialogRef.current) {
        const A = Array.from(dialogRef.current.querySelectorAll("button,input,textarea,select,a[href],iframe")).filter(
          (z) => !z.disabled && z.tabIndex >= 0 && z.getClientRects().length > 0,
        );
        if (!A.length) return;
        const g = A[0],
          k = A[A.length - 1];
        if (v.shiftKey && document.activeElement === g) {
          v.preventDefault();
          k.focus();
        } else if (!v.shiftKey && document.activeElement === k) {
          v.preventDefault();
          g.focus();
        }
      }
    },
    errors = {
      name: !form.name.trim(),
      email: !isValidEmail(form.email),
      company: !form.company.trim(),
    },
    mailtoHref = () => {
      const subject = "Quote request: " + form.interest + " (" + form.company.trim() + ")",
        body = [
          "Name: " + form.name.trim(),
          "Company / plant: " + form.company.trim(),
          "Email: " + form.email.trim(),
          "Phone: " + (form.phone.trim() || "-"),
          "Area of interest: " + form.interest,
          "",
          "Requirement:",
          form.message.trim() || "-",
        ].join("\n");
      return "mailto:" + company.email + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
    },
    submitContact = async (v) => {
      v.preventDefault();
      if (sendingRef.current) return;
      setSubmitted(true);
      if (errors.name || errors.email || errors.company) {
        const field = ["name", "company", "email"].find((name) => errors[name]);
        dialogRef.current?.querySelector(`input[name="${field}"]`)?.focus();
        return;
      }
      if (botcheck) {
        setStatus("sent"); // a bot filled the hidden field: pretend, send nothing
        return;
      }
      if (!WEB3FORMS_KEY) {
        window.location.assign(mailtoHref());
        setStatus("mailed");
        return;
      }
      if (!captchaToken) {
        setCaptchaError("Please complete the verification before sending.");
        captchaRegionRef.current?.focus();
        return;
      }
      sendingRef.current = true;
      setStatus("busy");
      setSubmitError("");
      const controller = new AbortController();
      const timeout = window.setTimeout(() => controller.abort(), 20000);
      try {
        const res = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          signal: controller.signal,
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            access_key: WEB3FORMS_KEY,
            subject: "Quote request: " + form.interest + " · " + form.company.trim(),
            from_name: "ChemBond website",
            name: form.name.trim(),
            email: form.email.trim(),
            company: form.company.trim(),
            phone: form.phone.trim() || "-",
            area_of_interest: form.interest,
            message: form.message.trim() || "-",
            "h-captcha-response": captchaToken,
            botcheck: false,
          }),
        });
        const json = await res.json().catch(() => ({}));
        if (res.ok && json.success === true) {
          setStatus("sent");
        } else {
          const reason = json.message || json.body?.message;
          setSubmitError(
            res.status === 429
              ? "Too many attempts. Please wait a while before trying again."
              : typeof reason === "string" && /captcha|verification/i.test(reason)
                ? "Verification wasn't accepted. Complete a fresh check and try again."
                : typeof reason === "string" && /access.?key|invalid key|domain|disabled|inactive/i.test(reason)
                  ? "The quote form is temporarily unavailable."
                  : typeof reason === "string" && reason.trim()
                    ? reason
                    : "The form service couldn't accept your request. Please try again.",
          );
          setStatus("failed");
        }
      } catch {
        setSubmitError("We couldn't confirm delivery. Check your connection and try again.");
        setStatus("failed");
      } finally {
        window.clearTimeout(timeout);
        sendingRef.current = false;
        // Tokens are single-use, including after a rejected or interrupted request.
        setCaptchaToken("");
        captchaRef.current?.resetCaptcha();
      }
    },
    changeField = (v) => (A) => setForm((g) => ({ ...g, [v]: A.target.value }));
  return (
    <div
      className="cnl-dialog"
      onMouseDown={(v) => v.target === v.currentTarget && onClose()}
      onKeyDown={handleKeyDown}
    >
      <div
        className={"cnl-dialog-box" + (["sent", "mailed"].includes(status) ? " is-complete" : "")}
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="cnl-dlg-t"
      >
        <button className="cnl-dialog-close" aria-label="Close" onClick={onClose}>
          <Icon name="x" size={16} />
        </button>
        {status === "sent" || status === "mailed" ? (
          <div className="cnl-done" role="status">
            <i>
              <Icon name="check" size={22} stroke={2.4} />
            </i>
            <h2 id="cnl-dlg-t">
              {status === "sent" ? "Request sent." : "Thanks, " + form.name.trim().split(" ")[0] + "."}
            </h2>
            {status === "sent" ? (
              <p>
                {"Thanks, "}
                {form.name.trim().split(" ")[0]}
                {". One of our engineers will reply to "}
                {form.email.trim()}
                {". For anything urgent, "}
                <a href={company.phoneHref} style={{ textDecoration: "underline" }}>
                  call us
                </a>
                {"."}
              </p>
            ) : (
              <p>
                {"Your email app should now be open with the request addressed to "}
                {company.email}
                {". Press send there. If nothing opened, "}
                <a href={company.phoneHref} style={{ textDecoration: "underline" }}>
                  call us
                </a>
                {"."}
              </p>
            )}
            <div style={{ marginTop: 20 }}>
              <MagneticButton label="Done" onClick={onClose} />
            </div>
          </div>
        ) : (
          <form className="cnl-quote-form" onSubmit={submitContact} noValidate aria-busy={status === "busy"}>
            <div className="cnl-dialog-head">
              <h2 id="cnl-dlg-t" tabIndex={-1}>Get a quote</h2>
              <p>Tell us what your plant needs. Our engineers will get back to you by email.</p>
            </div>
            <div className="cnl-dialog-content">
              {/* honeypot: hidden from people, filled by bots */}
              <input
                type="checkbox"
                name="botcheck"
                hidden
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                checked={botcheck}
                onChange={(e) => setBotcheck(e.target.checked)}
              />
              <div className="cnl-fields">
                <label className={"cnl-field" + (submitted && errors.name ? " is-bad" : "")}>
                  {"Name"}
                  <input
                    name="name"
                    required
                    value={form.name}
                    onChange={changeField("name")}
                    autoComplete="name"
                    aria-invalid={submitted && errors.name}
                  />
                </label>
                <label className={"cnl-field" + (submitted && errors.company ? " is-bad" : "")}>
                  {"Company / plant"}
                  <input
                    name="company"
                    required
                    value={form.company}
                    onChange={changeField("company")}
                    autoComplete="organization"
                    aria-invalid={submitted && errors.company}
                  />
                </label>
                <label className={"cnl-field cnl-field-email" + (submitted && errors.email ? " is-bad" : "")}>
                  {"Email"}
                  <input
                    name="email"
                    required
                    type="email"
                    aria-label="Email"
                    aria-describedby={submitted && errors.email ? "cnl-contact-email-error" : undefined}
                    value={form.email}
                    onChange={changeField("email")}
                    autoComplete="email"
                    aria-invalid={submitted && errors.email}
                  />
                  {submitted && errors.email ? <em id="cnl-contact-email-error">{"Enter an address like you@company.com"}</em> : null}
                </label>
                <label className="cnl-field cnl-field-phone">
                  {"Phone"}
                  <input
                    name="phone"
                    type="tel"
                    value={form.phone}
                    onChange={changeField("phone")}
                    autoComplete="tel"
                    placeholder="Optional"
                  />
                </label>
                <div className="cnl-field is-wide">
                  <span id="cnl-vol-l">{"Area of interest"}</span>
                  <select className="cnl-interest-select" aria-labelledby="cnl-vol-l"
                    value={form.interest} onChange={changeField("interest")}>
                    {interests.map((interest) => <option key={interest} value={interest}>{interest}</option>)}
                  </select>
                  <div className="cnl-vol" role="radiogroup" aria-labelledby="cnl-vol-l">
                    {interests.map((v) => (
                      <button
                        key={v}
                        type="button"
                        role="radio"
                        aria-checked={form.interest === v}
                        onClick={() => setForm((A) => ({ ...A, interest: v }))}
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                </div>
                <label className="cnl-field is-wide">
                  {"Your requirement"}
                  <textarea
                    name="message"
                    value={form.message}
                    onChange={changeField("message")}
                    placeholder="Plant type, water source, flow rate and the issue…"
                  />
                </label>
              </div>
              {WEB3FORMS_KEY && (
                <div className="cnl-captcha" ref={captchaRegionRef} tabIndex={-1}
                  role="group" aria-label="Human verification" aria-describedby="cnl-captcha-error">
                  {captchaSize && <HCaptcha
                    key={`${captchaSize}-${captchaAttempt}`}
                    ref={captchaRef}
                    sitekey={HCAPTCHA_SITE_KEY}
                    reCaptchaCompat={false}
                    size={captchaSize}
                    theme="light"
                    onVerify={(token) => { captchaOpenRef.current = false; setCaptchaToken(token); setCaptchaError(""); }}
                    onExpire={() => { setCaptchaToken(""); setCaptchaError("Verification expired. Please complete it again."); }}
                    onChalExpired={() => { captchaOpenRef.current = false; setCaptchaToken(""); setCaptchaError("The verification timed out. Please try again."); }}
                    onError={() => { captchaOpenRef.current = false; setCaptchaToken(""); setCaptchaError("Verification couldn't load. Please retry or check your connection."); }}
                    onOpen={() => { captchaOpenRef.current = true; }}
                    onClose={() => { captchaOpenRef.current = false; }}
                  />}
                  <div id="cnl-captcha-error" role="status">
                    {captchaError && <p>{captchaError}</p>}
                    {captchaError && <button type="button" onClick={() => {
                      setCaptchaToken("");
                      setCaptchaError("");
                      captchaOpenRef.current = false;
                      setCaptchaAttempt((attempt) => attempt + 1);
                    }}>Retry verification</button>}
                  </div>
                </div>
              )}
            </div>
            <div className="cnl-dialog-foot">
              <small aria-live="polite" className={status === "failed" ? "is-error" : undefined}>
                {status === "failed" ? (
                  <React.Fragment>
                    {submitError + " "}
                    <a href={mailtoHref()} style={{ textDecoration: "underline" }}>
                      {"Email us directly"}
                    </a>
                    {"."}
                  </React.Fragment>
                ) : WEB3FORMS_KEY ? (
                  "Sent directly to our engineers."
                ) : (
                  "Opens your email app, addressed to " + company.email + "."
                )}
              </small>
              <MagneticButton label={status === "busy" ? "Sending…" : "Send request"} type="submit" size="lg" disabled={status === "busy"} />
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
