"use client";

import * as React from "react";
import { Icon, BrandMark, MagneticButton } from "./primitives";
export function Navigation({
  brand,
  logo,
  nav,
  login,
  action,
  onAction,
  onNav,
  reduced,
}) {
  const [scrolled, setScrolled] = React.useState(false),
    [hidden, setHidden] = React.useState(false),
    [menuOpen, setMenuOpen] = React.useState(false),
    linksRef = React.useRef(null),
    sheetRef = React.useRef(null),
    menuButtonRef = React.useRef(null),
    menuId = React.useId();
  (React.useEffect(() => {
    let g = window.scrollY;
    const k = () => {
      const z = window.scrollY;
      (setScrolled(z > 8),
        z > 640 && z - g > 6
          ? setHidden(true)
          : (g - z > 6 || z < 640) && setHidden(false),
        (g = z));
    };
    return (
      k(),
      window.addEventListener("scroll", k, {
        passive: true,
      }),
      () => window.removeEventListener("scroll", k)
    );
  }, []),
    React.useEffect(() => {
      const sheet = sheetRef.current;
      if (!menuOpen) {
        if (sheet?.open) sheet.close();
        return;
      }
      sheet.showModal();
      const menuButton = menuButtonRef.current;
      const previousOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      const desktop = window.matchMedia("(min-width: 1024px)");
      const closeOnDesktop = () => { if (desktop.matches) setMenuOpen(false); };
      desktop.addEventListener("change", closeOnDesktop);
      return () => {
        document.body.style.overflow = previousOverflow;
        desktop.removeEventListener("change", closeOnDesktop);
        if (sheet.open) sheet.close();
        menuButton?.focus({ preventScroll: true });
      };
    }, [menuOpen]));
  const moveNavHighlight = (g) => {
      const k = linksRef.current,
        z = g.currentTarget;
      k &&
        (k.style.setProperty("--cnl-lx", z.offsetLeft + "px"),
        k.style.setProperty("--cnl-lw", z.offsetWidth + "px"),
        k.style.setProperty("--cnl-lo", "1"));
    },
    hideNavHighlight = () =>
      linksRef.current && linksRef.current.style.setProperty("--cnl-lo", "0"),
    handleAction = (g) => {
      action.href ? onNav(action.href, g) : (g.preventDefault(), onAction());
    };
  return (
    <header
      className={
        "cnl-nav" +
        (scrolled ? " is-scrolled" : "") +
        (hidden && !menuOpen ? " is-hidden" : "")
      }
    >
      <a
        className="cnl-brand"
        href="#top"
        onClick={(g) => onNav("#top", g)}
        aria-label={brand + ", home"}
      >
        {logo || <BrandMark size={25} />}
        <span>{brand}</span>
      </a>
      <nav
        className="cnl-links"
        ref={linksRef}
        aria-label="Main"
        onPointerLeave={hideNavHighlight}
      >
        {nav.map((g) => (
          <a
            key={g.label}
            className="cnl-link"
            href={g.href || "#"}
            onPointerEnter={moveNavHighlight}
            onFocus={moveNavHighlight}
            onBlur={hideNavHighlight}
            onClick={(k) => onNav(g.href, k)}
          >
            {g.label}
          </a>
        ))}
      </nav>
      <div className="cnl-nav-end">
        <MagneticButton
          label={action.label}
          href={action.href}
          onClick={handleAction}
          reduced={reduced}
        />
        {login ? (
          <a className="cnl-signin" href={login.href || "#"}>
            {login.label}
          </a>
        ) : null}
        <button
          ref={menuButtonRef}
          className="cnl-burger"
          aria-label="Open menu"
          aria-expanded={menuOpen}
          aria-controls={menuId}
          onClick={() => setMenuOpen(true)}
        >
          <Icon name="menu" size={18} />
        </button>
      </div>
        <dialog
          ref={sheetRef}
          id={menuId}
          className="cnl-sheet"
          aria-label="Navigation menu"
          onCancel={(event) => { event.preventDefault(); setMenuOpen(false); }}
          onKeyDown={(event) => {
            if (event.key !== "Tab") return;
            const controls = event.currentTarget.querySelectorAll("a[href], button:not([disabled])");
            const first = controls[0];
            const last = controls[controls.length - 1];
            if (event.shiftKey && document.activeElement === first) {
              event.preventDefault();
              last?.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
              event.preventDefault();
              first?.focus();
            }
          }}
        >
          <div className="cnl-sheet-top">
            <span className="cnl-brand">
              {logo || <BrandMark size={25} />}
              <span>{brand}</span>
            </span>
            <button
              className="cnl-burger"
              aria-label="Close menu"
              onClick={() => setMenuOpen(false)}
              autoFocus
            >
              <Icon name="x" size={18} />
            </button>
          </div>
          <p className="cnl-sheet-label">Explore ChemBond</p>
          <nav className="cnl-sheet-links" aria-label="Mobile navigation">
            {nav.map((g, k) => (
              <a
                key={g.label}
                href={g.href || "#"}
                style={{
                  animationDelay: 60 + k * 50 + "ms",
                }}
                onClick={(z) => {
                  (setMenuOpen(false), onNav(g.href, z));
                }}
              >
                <span className="cnl-sheet-index">{String(k + 1).padStart(2, "0")}</span>
                <span>{g.label}</span>
                <Icon name="arrow" size={20} />
              </a>
            ))}
          </nav>
          <div className="cnl-sheet-end">
            <p>Water treatment, from intake to reuse.<br /><span>New Delhi · Working across India</span></p>
            <MagneticButton
              label={action.label}
              size="lg"
              onClick={(g) => {
                (setMenuOpen(false), handleAction(g));
              }}
            />
            {login ? (
              <a
                className="cnl-signin"
                href={login.href || "#"}
              >
                <Icon name="phone" size={16} />{login.label}
              </a>
            ) : null}
          </div>
        </dialog>
    </header>
  );
}
