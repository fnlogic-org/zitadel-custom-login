"use client";

import { useEffect, useState } from "react";
import type { FrameProps } from "../contract";

export function HighRankFrame({ children, app }: FrameProps) {
  const [open, setOpen] = useState(false);
  const [isNarrow, setIsNarrow] = useState(false);

  const base = app?.siteUrl?.replace(/\/+$/, "");
  const label = app?.label ?? "HighRank";

  useEffect(() => {
    if (typeof window.matchMedia !== "function") return;
    const mq = window.matchMedia("(max-width: 980px)");
    const update = () => setIsNarrow(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    document.body.classList.toggle("hr-menu-open", open);
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", close);
    return () => {
      document.body.classList.remove("hr-menu-open");
      window.removeEventListener("keydown", close);
    };
  }, [open]);

  const closeMenu = () => setOpen(false);

  const brand = (
    <>
      <span className="hr-mark" aria-hidden="true">
        H
      </span>
      <span className="hr-wordmark">{label}</span>
    </>
  );

  return (
    <div className="hr-page">
      <a className="hr-skip-link" href="#main-content">
        Skip to content
      </a>
      <header className="hr-site-header">
        <div className="hr-shell hr-header-inner">
          {base ? (
            <a className="hr-brand" href={base} aria-label={`${label} home`}>
              {brand}
            </a>
          ) : (
            <span className="hr-brand">{brand}</span>
          )}
          {base && (
            <>
              <button
                className={open ? "hr-menu-toggle is-open" : "hr-menu-toggle"}
                type="button"
                aria-label={open ? "Close navigation" : "Open navigation"}
                aria-expanded={open}
                aria-controls="hr-navigation"
                onClick={() => setOpen((value) => !value)}
              >
                <span />
                <span />
              </button>
              <nav
                id="hr-navigation"
                className={open ? "hr-nav is-open" : "hr-nav"}
                aria-label="Main navigation"
                aria-hidden={isNarrow && !open ? true : undefined}
                inert={isNarrow && !open ? true : undefined}
              >
                <a href={`${base}/pricing`} onClick={closeMenu}>
                  Pricing
                </a>
                <a className="hr-nav-cta" href={`${base}/#audit`} onClick={closeMenu}>
                  Run free audit
                </a>
                <a href={`${base}/whitepaper`} onClick={closeMenu}>
                  Whitepaper
                </a>
                <a href={`${base}/contact-us`} onClick={closeMenu}>
                  Contact us
                </a>
                <a href={`${base}/login`} onClick={closeMenu}>
                  Sign in
                </a>
              </nav>
            </>
          )}
        </div>
      </header>
      <main id="main-content" className="hr-main">
        <div className="hr-content">{children}</div>
      </main>
      <footer className="hr-footer">
        <div className="hr-shell hr-footer-inner">
          {base ? (
            <a className="hr-brand hr-footer-brand" href="#main-content" aria-label="Back to top">
              {brand}
            </a>
          ) : (
            <span className="hr-brand hr-footer-brand">{brand}</span>
          )}
          {base && (
            <div className="hr-footer-nav" role="navigation" aria-label="Legal">
              <a href={`${base}/about`}>About</a>
              <a href={`${base}/contact-us`}>Contact</a>
              <a href={`${base}/legal/terms`}>Terms</a>
              <a href={`${base}/legal/privacy`}>Privacy</a>
            </div>
          )}
          <span>© 2026 {label}</span>
        </div>
      </footer>
    </div>
  );
}
