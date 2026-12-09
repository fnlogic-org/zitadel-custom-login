import fs from "node:fs";
import path from "node:path";
import { describe, expect, test } from "vitest";

const THEME_CSS_PATH = path.resolve(__dirname, "../../../public/themes/highrank/theme.css");
const css = fs.readFileSync(THEME_CSS_PATH, "utf8");

describe("highrank theme.css", () => {
  test('secondary button[type="button"] selectors exclude [data-testid="submit-button"]', () => {
    const matches = css.match(/button\[type="button"\][^,{]*/g) ?? [];
    expect(matches.length).toBeGreaterThanOrEqual(1);
    for (const selector of matches) {
      expect(selector).toContain(':not([data-testid="submit-button"])');
    }
    expect(css).toContain("button[e2e]");
  });

  test("uses DM Sans for body text, Manrope for display and no Space Grotesk", () => {
    expect(css).toContain('url("fonts/dm-sans.woff2") format("woff2")');
    expect(css).toContain('url("fonts/manrope.ttf")');
    expect(css).toContain('url("fonts/instrument-sans.ttf")');
    expect(css).not.toContain("space-grotesk");
    expect(css).not.toContain("Space Grotesk");
  });

  test("has no .dark selectors: light is forced through the theme provider instead (see forced-theme.test.tsx)", () => {
    expect(css).not.toContain(".dark [");
    expect(css).not.toContain("#3f463c");
    expect(css).not.toContain("#20241d");
    expect(css).toContain("color-scheme: light");
  });

  test("hides the back button on the loginname screen without reordering anything in CSS", () => {
    const backBlock =
      css.match(/\.hr-screen-loginname \[data-entry="first"\] \[data-testid="back-button"\]\s*\{[^}]+\}/)?.[0] ?? "";
    expect(backBlock).toContain("display: none");

    expect(css.match(/(^|[\s;])order\s*:/g) ?? []).toHaveLength(0);
    expect(css).not.toContain(".hr-form > form");

    const registerBlock = css.match(/\[data-testid="register-button"\]\s*\{[^}]+\}/)?.[0] ?? "";
    expect(registerBlock).toContain("width: 100%");
  });

  test("scopes the generic secondary button rule to the form area and keeps the mobile card padding at 40px", () => {
    expect(css).toContain('.hr-form button[type="button"]:not([data-testid="submit-button"])');
    expect(css).not.toContain("padding: 28px 24px");
  });

  test("shows the mobile navigation only when the details menu is open, and the panel can scroll", () => {
    expect(css).toContain(".hr-nav-desktop");
    expect(css).toContain(".hr-menu[open] .hr-nav-mobile");
    expect(css).toContain("visibility: hidden");
    expect(css).toContain("overflow-y: auto");
    expect(css).toContain("scroll-margin-top: 92px");
  });

  test("styles the IdP label as the old or-divider with lines on both sides", () => {
    expect(css).toContain(".hr-form p.ztdl-p.text-center::before");
    expect(css).toContain(".hr-form p.ztdl-p.text-center::after");
    const divider =
      css.match(
        /\.hr-form p\.ztdl-p\.text-center::before,\s*\[data-login-theme="highrank"\] \.hr-form p\.ztdl-p\.text-center::after\s*\{[^}]+\}/,
      )?.[0] ?? "";
    expect(divider).toContain("height: 1px");
  });

  test("matches the old logo mark", () => {
    const mark = css.match(/\.hr-mark\s*\{[^}]+\}/)?.[0] ?? "";
    expect(mark).toContain("width: 31px");
    expect(mark).toContain("height: 31px");
    expect(mark).toContain("border-radius: 9px 9px 9px 2px");
    expect(mark).toContain("#d8ff62");
    expect(mark).toContain("rotate(-3deg)");
  });

  test("gives the heading the old size, line-height and gap", () => {
    const heading = css.match(/\.hr-intro h1,\s*\[data-login-theme="highrank"\] h1\s*\{[^}]+\}/)?.[0] ?? "";
    expect(heading).toContain("28px/1");
    expect(heading).toContain("margin: 0 0 28px");
  });

  test("gives back+continue rows a clear gap, equal height and a growing second button, scoped to the back+submit row shape", () => {
    const row = css.match(/\.hr-form div\.flex\.flex-row\.w-full:has\(> button ~ button\)\s*\{[^}]+\}/)?.[0] ?? "";
    expect(css).toContain('[data-login-theme="highrank"] .hr-form div.flex.flex-row.w-full:has(> button ~ button)');
    expect(row).toContain("gap: 12px");
    expect(row).toContain("align-items: stretch");

    const buttons =
      css.match(/\.hr-form div\.flex\.flex-row\.w-full:has\(> button ~ button\) > button\s*\{[^}]+\}/)?.[0] ?? "";
    expect(buttons).toContain("width: auto");
    expect(buttons).toContain("height: 48px");

    const secondButton = css.match(/> button ~ button\s*\{[^}]+\}/)?.[0] ?? "";
    expect(secondButton).toContain("flex: 1 1 0");

    expect(css).toContain("gap: 10px");
  });

  test("hides an intro paragraph only when its sole child is the empty loginname/password description span", () => {
    expect(css).toContain('span[data-i18n-key="loginname.description"]:empty:only-child');
    expect(css).toContain('span[data-i18n-key="password.verify.description"]:empty:only-child');
    expect(css).not.toContain(".hr-intro p:has(> span:empty)");
    expect(css).not.toContain(".hr-intro p:empty");
  });
});
