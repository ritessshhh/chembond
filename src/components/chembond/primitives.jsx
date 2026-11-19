"use client";

import * as React from "react";
import { gsap } from "./animation";
import { PALETTES } from "./config";
import { splitWords, initials, mountainPath } from "./utils";
export const ICON_PATHS = {
  chev: <path d="m9 6 6 6-6 6" />,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  chat: <path d="M4 5h16v11H9l-5 4z" />,
  mic: (
    <React.Fragment>
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
    </React.Fragment>
  ),
  multi: (
    <React.Fragment>
      <rect x="3" y="8" width="12" height="12" rx="2" />
      <path d="M9 4h9a2 2 0 0 1 2 2v9" />
    </React.Fragment>
  ),
  folder: (
    <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
  ),
  doc: (
    <React.Fragment>
      <path d="M6 3h8l4 4v14H6z" />
      <path d="M14 3v4h4" />
    </React.Fragment>
  ),
  image: (
    <React.Fragment>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <circle cx="9" cy="10" r="2" />
      <path d="m21 16-5-5-9 9" />
    </React.Fragment>
  ),
  music: (
    <React.Fragment>
      <path d="M9 18V5l11-2v13" />
      <circle cx="6" cy="18" r="3" />
      <circle cx="17" cy="16" r="3" />
    </React.Fragment>
  ),
  play: <path d="M8 5v14l11-7z" fill="currentColor" stroke="none" />,
  pause: (
    <React.Fragment>
      <rect
        x="6"
        y="5"
        width="4"
        height="14"
        rx="1"
        fill="currentColor"
        stroke="none"
      />
      <rect
        x="14"
        y="5"
        width="4"
        height="14"
        rx="1"
        fill="currentColor"
        stroke="none"
      />
    </React.Fragment>
  ),
  restart: (
    <React.Fragment>
      <path d="M3 12a9 9 0 1 0 3-6.7" />
      <path d="M3 4v5h5" />
    </React.Fragment>
  ),
  sound: (
    <React.Fragment>
      <path d="M4 9v6h4l5 4V5L8 9z" />
      <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" />
    </React.Fragment>
  ),
  mute: (
    <React.Fragment>
      <path d="M4 9v6h4l5 4V5L8 9z" />
      <path d="m17 9 5 6M22 9l-5 6" />
    </React.Fragment>
  ),
  check: <path d="m5 12 5 5 9-10" />,
  x: <path d="M6 6l12 12M18 6 6 18" />,
  menu: <path d="M4 9h16M4 15h16" />,
  phone: (
    <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />
  ),
  globe: (
    <React.Fragment>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
    </React.Fragment>
  ),
  mail: (
    <React.Fragment>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </React.Fragment>
  ),
  whats: <path d="M4 20l1.4-4.2A8 8 0 1 1 8.6 19z" />,
  shield: <path d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6z" />,
  spark: (
    <path d="M12 3v5M12 16v5M3 12h5M16 12h5M6 6l3 3M15 15l3 3M6 18l3-3M15 9l3-3" />
  ),
  memory: (
    <React.Fragment>
      <path d="M12 3a6 6 0 0 0-6 6c0 2.4 1.3 3.8 2.5 5 .8.8 1.5 1.7 1.5 3h4c0-1.3.7-2.2 1.5-3 1.2-1.2 2.5-2.6 2.5-5a6 6 0 0 0-6-6z" />
      <path d="M10 21h4" />
    </React.Fragment>
  ),
  user: (
    <React.Fragment>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </React.Fragment>
  ),
  bolt: <path d="M13 3 5 14h6l-1 7 8-11h-6z" />,
  // ChemBond additions
  tower: <path d="M7 21c1.5-4 1.5-9-1-15h12c-2.5 6-2.5 11-1 15zM9 3c0-1 2-1 2 0s2 1 2 0" />,
  flame: (
    <path d="M12 3c1 3 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5.3 1.5 1 2.5 2 2.5-1-3 0-6 1-8z" />
  ),
  drop: <path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z" />,
  gauge: (
    <React.Fragment>
      <path d="M4 17a8 8 0 1 1 16 0" />
      <path d="m12 17 4-5" />
    </React.Fragment>
  ),
  calendar: (
    <React.Fragment>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M3 10h18M8 3v4M16 3v4" />
    </React.Fragment>
  ),
  wrench: (
    <path d="M14.5 6.5a4 4 0 0 0 5 5l-8.5 8.5a2.1 2.1 0 0 1-3-3l8.5-8.5a4 4 0 0 1-2-2zM15 4l-2 2 1 3 3 1 2-2" />
  ),
  box: (
    <React.Fragment>
      <path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z" />
      <path d="M3 7.5 12 12l9-4.5M12 12v9" />
    </React.Fragment>
  ),
  build: (
    <React.Fragment>
      <path d="M3 21h18M5 21V9l7-5 7 5v12" />
      <path d="M9 21v-6h6v6" />
    </React.Fragment>
  ),
  cycle: (
    <React.Fragment>
      <path d="M20 12a8 8 0 0 1-13.7 5.7M4 12a8 8 0 0 1 13.7-5.7" />
      <path d="M18 3v4h-4M6 21v-4h4" />
    </React.Fragment>
  ),
  pipe: (
    <React.Fragment>
      <path d="M3 9h11a4 4 0 0 1 4 4v8M3 15h8a1 1 0 0 1 1 1v5" />
      <path d="M3 7v10M16 21h6" />
    </React.Fragment>
  ),
  flask: (
    <React.Fragment>
      <path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3" />
      <path d="M7.5 15h9" />
    </React.Fragment>
  ),
  pin: (
    <React.Fragment>
      <path d="M12 21s7-6 7-12a7 7 0 0 0-14 0c0 6 7 12 7 12z" />
      <circle cx="12" cy="9" r="2.5" />
    </React.Fragment>
  ),
};
export function Icon({ name, size = 16, stroke = 1.7 }) {
  return (
    <svg
      className="cnl-svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICON_PATHS[name]}
    </svg>
  );
}
// ChemBond's CB monogram (public/images/logo/chembond-mark.png, cut from the company logo).
// `size` is its height in px; the monogram is 456 × 480.
export function BrandMark({ size = 22 }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- static export, already sized
    <img
      className="cnl-svg cnl-brand-mark"
      src="/images/logo/chembond-mark.png"
      alt=""
      aria-hidden="true"
      width={Math.round((size * 456) / 480)}
      height={size}
      decoding="async"
      draggable={false}
    />
  );
}
export function MountainRidges({ tones }) {
  const gradientId = "cnl" + React.useId().replace(/[^a-zA-Z0-9]/g, ""),
    colors = tones.length >= 6 ? tones : PALETTES.fog.ridges;
  return (
    <svg
      className="cnl-ridges"
      viewBox="0 0 1600 900"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradientId + "s"} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={colors[0]} />
          <stop offset="0.7" stopColor={colors[1]} />
        </linearGradient>
      </defs>
      <rect width="1600" height="900" fill={"url(#" + gradientId + "s)"} />
      <path d={mountainPath(3, 470, 70)} fill={colors[2]} opacity="0.75" />
      <path d={mountainPath(11, 560, 80)} fill={colors[3]} opacity="0.85" />
      <path d={mountainPath(23, 660, 70)} fill={colors[4]} />
      <path d={mountainPath(41, 780, 60)} fill={colors[5]} />
    </svg>
  );
}
export function Landscape({ src, tones, className, style, children, eager }) {
  const [imageStatus, setImageStatus] = React.useState("load"),
    imageRef = React.useRef(null);
  return (
    React.useEffect(() => {
      const h = imageRef.current;
      setImageStatus(h && h.complete && h.naturalWidth ? "ok" : "load");
    }, [src]),
    (
      <div
        className={"cnl-vista" + (className ? " " + className : "")}
        style={style}
      >
        <div className="cnl-vista-media" data-vista-media="">
          <div className="cnl-vista-drift" data-vista-drift="">
            <MountainRidges tones={tones} />
            {src && imageStatus !== "fail" ? (
              <img
                ref={imageRef}
                className="cnl-img"
                src={src}
                alt=""
                decoding="async"
                loading={eager ? "eager" : "lazy"}
                data-ok={imageStatus === "ok" ? "true" : "false"}
                onLoad={() => setImageStatus("ok")}
                onError={() => setImageStatus("fail")}
              />
            ) : null}
          </div>
        </div>
        <div className="cnl-vista-shade" aria-hidden="true" />
        {children}
      </div>
    )
  );
}
export function MagneticButton({
  label,
  href,
  onClick,
  size,
  tone,
  type,
  disabled,
  reduced,
}) {
  const buttonRef = React.useRef(null),
    buttonClass =
      "cnl-pill" + (size ? " is-lg" : "") + (tone ? " is-light" : ""),
    onPointerMove = (f) => {
      const j = buttonRef.current;
      if (!j || reduced || f.pointerType !== "mouse") return;
      const C = j.getBoundingClientRect();
      gsap.to(j, {
        x: (f.clientX - C.left - C.width / 2) * 0.22,
        y: (f.clientY - C.top - C.height / 2) * 0.3,
        duration: 0.4,
        ease: "power3.out",
      });
    },
    onPointerLeave = () => {
      buttonRef.current &&
        gsap.to(buttonRef.current, {
          x: 0,
          y: 0,
          duration: 0.7,
          ease: "elastic.out(1,0.45)",
        });
    },
    buttonLabel = (
      <span className="cnl-roll" data-t={label}>
        <span>{label}</span>
      </span>
    );
  return href ? (
    <a
      ref={(f) => {
        buttonRef.current = f;
      }}
      className={buttonClass}
      aria-label={label}
      href={href}
      onClick={onClick}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      data-magnetic=""
    >
      {buttonLabel}
    </a>
  ) : (
    <button
      ref={(f) => {
        buttonRef.current = f;
      }}
      className={buttonClass}
      aria-label={label}
      type={type || "button"}
      onClick={onClick}
      disabled={disabled}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      data-magnetic=""
    >
      {buttonLabel}
    </button>
  );
}
export function Avatar({ name, src }) {
  const [imageFailed, setImageFailed] = React.useState(false);
  return (
    <span className="cnl-avatar">
      {initials(name)}
      {src && !imageFailed ? (
        <img
          src={src}
          alt=""
          loading="lazy"
          onError={() => setImageFailed(true)}
        />
      ) : null}
    </span>
  );
}
export function AnimatedWords({ text }) {
  const words = splitWords(text);
  return (
    <React.Fragment>
      {words.map((l, r) => (
        <React.Fragment key={r}>
          <span data-w="">{l}</span>
          {r < words.length - 1 ? " " : ""}
        </React.Fragment>
      ))}
    </React.Fragment>
  );
}
