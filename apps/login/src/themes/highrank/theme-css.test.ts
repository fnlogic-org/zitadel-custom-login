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
    const normalized = css.replace(/\s+/g, " ");
    const row =
      normalized.match(
        /\.hr-form div\.flex\.flex-row\.w-full:has\(> button ~ button\):not\(:has\(> \[data-testid="deny-button"\]\)\)\s*\{[^}]+\}/,
      )?.[0] ?? "";
    expect(normalized).toContain(
      '[data-login-theme="highrank"] .hr-form div.flex.flex-row.w-full:has(> button ~ button):not(:has(> [data-testid="deny-button"]))',
    );
    expect(row).toContain("gap: 12px");
    expect(row).toContain("align-items: stretch");

    const buttons =
      normalized.match(
        /\.hr-form div\.flex\.flex-row\.w-full:has\(> button ~ button\):not\(:has\(> \[data-testid="deny-button"\]\)\) > button \{[^}]+\}/,
      )?.[0] ?? "";
    expect(buttons).toContain("width: auto");
    expect(buttons).toContain("height: 48px");

    const secondButton = normalized.match(/> button ~ button \{[^}]+\}/)?.[0] ?? "";
    expect(secondButton).toContain("flex: 1 1 0");

    expect(css).toContain("gap: 10px");
  });

  test("back+continue row selector matches a username row but not the consent deny row", () => {
    const normalized = css.replace(/\s+/g, " ");
    const rowSelector =
      normalized.match(
        /\[data-login-theme="highrank"\] \.hr-form div\.flex\.flex-row\.w-full:has\(> button ~ button\):not\(:has\(> \[data-testid="deny-button"\]\)\)/,
      )?.[0] ?? "";
    expect(rowSelector).not.toBe("");

    const allRowSelectors = normalized.match(/div\.flex\.flex-row\.w-full:has\(> button ~ button\)/g) ?? [];
    const excludedRowSelectors =
      normalized.match(
        /div\.flex\.flex-row\.w-full:has\(> button ~ button\):not\(:has\(> \[data-testid="deny-button"\]\)\)/g,
      ) ?? [];
    expect(allRowSelectors.length).toBeGreaterThan(0);
    expect(excludedRowSelectors.length).toBe(allRowSelectors.length);

    document.body.innerHTML = `
      <div data-login-theme="highrank">
        <div class="hr-screen-loginname">
          <div class="hr-form">
            <form>
              <div class="mt-4 flex w-full flex-row items-center">
                <button type="button" data-testid="back-button">Back</button>
                <span class="flex-grow"></span>
                <button type="submit" data-testid="submit-button">Continue</button>
              </div>
            </form>
          </div>
        </div>
        <div class="hr-screen-device-consent">
          <div class="hr-form">
            <div>
              <div class="mt-4 flex w-full flex-row items-center">
                <button type="button" data-testid="deny-button">Deny</button>
                <span class="flex-grow"></span>
                <button type="button" data-testid="submit-button">Approve</button>
              </div>
            </div>
          </div>
        </div>
      </div>`;

    const usernameRow = document.querySelector<HTMLElement>('[data-testid="back-button"]')?.closest<HTMLElement>("div.flex");
    const consentRow = document.querySelector<HTMLElement>('[data-testid="deny-button"]')?.closest<HTMLElement>("div.flex");
    expect(usernameRow).toBeTruthy();
    expect(consentRow).toBeTruthy();
    if (!usernameRow || !consentRow) return;

    let selectorSupported = true;
    try {
      usernameRow.matches(rowSelector);
    } catch {
      selectorSupported = false;
    }
    if (selectorSupported) {
      expect(usernameRow.matches(rowSelector)).toBe(true);
      expect(consentRow.matches(rowSelector)).toBe(false);
      expect(Array.from(document.querySelectorAll(rowSelector))).toEqual([usernameRow]);
    } else {
      // jsdom's nwsapi rejects a quoted attribute selector inside :not(:has(...)), so it cannot
      // evaluate the full row selector. The base selector still matches both rows, the consent
      // row is the one carrying the deny button, and rowSelector is the base selector plus the
      // :not(:has(> [data-testid="deny-button"])) exclusion (asserted on every row rule above).
      const baseSelector = rowSelector.replace(/:not\(:has\(> \[data-testid="deny-button"\]\)\)$/, "");
      expect(baseSelector).not.toBe(rowSelector);
      expect(rowSelector.endsWith(':not(:has(> [data-testid="deny-button"]))')).toBe(true);
      expect(usernameRow.matches(baseSelector)).toBe(true);
      expect(consentRow.matches(baseSelector)).toBe(true);
      expect(consentRow.querySelector('[data-testid="deny-button"]')?.parentElement).toBe(consentRow);
      expect(usernameRow.querySelector('[data-testid="deny-button"]')).toBeNull();
    }

    document.body.innerHTML = "";
  });

  test("password back and reset text-link rules outrank the generic secondary button rule", () => {
    const backSelector = '[data-login-theme="highrank"] .hr-screen-password div.hr-form button[data-testid="back-button"]';
    const resetSelector = '[data-login-theme="highrank"] .hr-screen-password div.hr-form button[data-testid="reset-button"]';
    expect(css).toContain(backSelector);
    expect(css).toContain(resetSelector);

    const genericIndex = css.indexOf('.hr-form button[type="button"]:not([data-testid="submit-button"])');
    expect(genericIndex).toBeGreaterThanOrEqual(0);
    expect(css.indexOf(backSelector)).toBeGreaterThan(genericIndex);
    expect(css.indexOf(resetSelector)).toBeGreaterThan(genericIndex);

    const backBlock =
      css.match(/\.hr-screen-password div\.hr-form button\[data-testid="back-button"\]\s*\{[^}]+\}/)?.[0] ?? "";
    expect(backBlock).toContain("background: transparent");
    expect(backBlock).toContain("border: 0");
    expect(backBlock).toContain("height: auto");
  });

  test("loginname register button rules outrank the generic secondary button rule", () => {
    const baseSelector =
      '[data-login-theme="highrank"] .hr-screen-loginname div.hr-form button[data-testid="register-button"]';
    expect(css).toContain(baseSelector);
    expect(css).toContain(`${baseSelector}:hover`);
    expect(css).toContain(`${baseSelector}:focus-visible`);
    expect(css).toContain(`${baseSelector}:disabled`);
    expect(css).not.toContain('.hr-screen-loginname [data-testid="register-button"]');

    const genericIndex = css.indexOf('.hr-form button[type="button"]:not([data-testid="submit-button"])');
    expect(genericIndex).toBeGreaterThanOrEqual(0);
    expect(css.indexOf(baseSelector)).toBeGreaterThan(genericIndex);

    const registerBlock =
      css.match(/\.hr-screen-loginname div\.hr-form button\[data-testid="register-button"\]\s*\{[^}]+\}/)?.[0] ?? "";
    expect(registerBlock).toContain("background: transparent");
    expect(registerBlock).toContain("border: 1px solid transparent");
    expect(registerBlock).toContain("width: 100%");
    expect(registerBlock).toContain("font: 600 13px/1");

    const hoverBlock =
      css.match(
        /button\[data-testid="register-button"\]:hover,\s*\[data-login-theme="highrank"\][^,{]*:focus-visible\s*\{[^}]+\}/,
      )?.[0] ?? "";
    expect(hoverBlock).toContain("border-color: var(--lt-line, #dddcd3)");
    expect(hoverBlock).toContain("background: var(--lt-input-bg, #f8f7f1)");
  });

  test("hides an intro paragraph only when its sole child is the empty loginname/password description span", () => {
    expect(css).toContain('span[data-i18n-key="loginname.description"]:empty:only-child');
    expect(css).toContain('span[data-i18n-key="password.verify.description"]:empty:only-child');
    expect(css).not.toContain(".hr-intro p:has(> span:empty)");
    expect(css).not.toContain(".hr-intro p:empty");
  });
});
