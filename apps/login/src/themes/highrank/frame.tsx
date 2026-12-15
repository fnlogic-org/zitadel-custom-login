"use client";

import { useRef, type KeyboardEvent } from "react";
import type { FrameProps } from "../contract";

export function HighRankFrame({ children, app }: FrameProps) {
  const menuRef = useRef<HTMLDetailsElement>(null);
  const toggleRef = useRef<HTMLElement>(null);

  const base = app?.siteUrl?.replace(/\/+$/, "");
  const label = app?.label ?? "HighRank";

  const closeMenu = () => {
    if (menuRef.current) menuRef.current.open = false;
  };

  const onMenuKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "Escape" || !menuRef.current?.open) return;
    menuRef.current.open = false;
    toggleRef.current?.focus();
  };

  const navLinks = base ? (
    <>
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
    </>
  ) : null;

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
              <nav className="hr-nav hr-nav-desktop" aria-label="Main navigation">
                {navLinks}
              </nav>
              <details className="hr-menu" ref={menuRef} onKeyDown={onMenuKeyDown}>
                <summary className="hr-menu-toggle" ref={toggleRef} aria-label="Menu">
                  <span aria-hidden="true" />
                  <span aria-hidden="true" />
                </summary>
                <nav className="hr-nav hr-nav-mobile" aria-label="Main navigation">
                  {navLinks}
                </nav>
              </details>
            </>
          )}
        </div>
      </header>
      <main id="main-content" className="hr-main" tabIndex={-1}>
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
