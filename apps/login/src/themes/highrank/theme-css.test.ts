import fs from "node:fs";
import path from "node:path";
import { describe, expect, test } from "vitest";

const THEME_CSS_PATH = path.resolve(__dirname, "../../../public/themes/highrank/theme.css");
const css = fs.readFileSync(THEME_CSS_PATH, "utf8");

describe("highrank theme.css", () => {
  test("secondary button[type=\"button\"] selectors exclude [data-testid=\"submit-button\"]", () => {
    const matches = css.match(/button\[type="button"\][^,{]*/g) ?? [];
    expect(matches.length).toBeGreaterThanOrEqual(2);
    for (const selector of matches) {
      expect(selector).toContain(':not([data-testid="submit-button"])');
    }
    expect(css).toContain("button[e2e]");
  });

  test("dark input :focus rule with #a8ce2c appears after the dark input rule", () => {
    const darkInputIdx = css.indexOf('.dark [data-login-theme="highrank"] input:not(');
    const darkFocusMatch = css.match(
      /\.dark \[data-login-theme="highrank"\] input:not\([^)]+\):not\([^)]+\):not\([^)]+\):focus\s*\{[^}]*#a8ce2c[^}]*\}/,
    );
    expect(darkInputIdx).toBeGreaterThan(-1);
    expect(darkFocusMatch).not.toBeNull();
    expect(darkFocusMatch!.index!).toBeGreaterThan(darkInputIdx);
  });

  test("uses #3f463c for dark lines and removes #555d49", () => {
    expect(css).not.toContain("#555d49");
    const darkInputBlock = css.match(/\.dark \[data-login-theme="highrank"\] input:not\([^{]+\{[^}]+\}/)?.[0] ?? "";
    const darkSecondaryBlock =
      css.match(/\.dark \[data-login-theme="highrank"\] button\[e2e\],[\s\S]*?\{[^}]+\}/)?.[0] ?? "";
    expect(darkInputBlock).toContain("#3f463c");
    expect(darkSecondaryBlock).toContain("#3f463c");
  });
});
