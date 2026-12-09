import fs from "node:fs";
import path from "node:path";
import { describe, expect, test } from "vitest";

const THEME_CSS_PATH = path.resolve(__dirname, "../../../public/themes/highrank/theme.css");
const css = fs.readFileSync(THEME_CSS_PATH, "utf8");

describe("highrank theme.css", () => {
  test('secondary button[type="button"] selectors exclude [data-testid="submit-button"]', () => {
    const matches = css.match(/button\[type="button"\][^,{]*/g) ?? [];
    expect(matches.length).toBeGreaterThanOrEqual(2);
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

  test("forces the light colours under .dark and keeps no dark-surface values", () => {
    const darkPage = css.match(/\.dark \[data-login-theme="highrank"\] \.hr-page\s*\{[^}]+\}/)?.[0] ?? "";
    expect(darkPage).toContain("#f6f5ef");
    expect(css).not.toContain("#3f463c");
    expect(css).not.toContain("#555d49");
    expect(css).not.toContain("#20241d");
  });

  test("hides the back button and reorders Create an account below the IdP button on the loginname screen", () => {
    const backBlock = css.match(/\.hr-screen-loginname \[data-testid="back-button"\]\s*\{[^}]+\}/)?.[0] ?? "";
    expect(backBlock).toContain("display: none");

    const wrapperBlock = css.match(/\.hr-screen-loginname \.hr-form > div\s*\{[^}]+\}/)?.[0] ?? "";
    expect(wrapperBlock).toContain("order: 4");

    const registerBlock = css.match(/\[data-testid="register-button"\]\s*\{[^}]+\}/)?.[0] ?? "";
    expect(registerBlock).toContain("order: 5");
    expect(registerBlock).toContain("width: 100%");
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

  test("hides an empty intro paragraph (the empty loginname description)", () => {
    expect(css).toContain(".hr-intro p:empty");
  });
});
