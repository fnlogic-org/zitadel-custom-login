import { cleanup, render } from "@testing-library/react";
import type { BrandingSettings } from "@zitadel/proto/zitadel/settings/v2/branding_settings_pb";
import { afterEach, describe, expect, test, vi } from "vitest";
import { applyTokensToBranding, SAFE_TOKEN_VALUE, ThemeTokens, type Tokens } from "./tokens";

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

const orgBranding = {
  lightTheme: {
    primaryColor: "#5469d4",
    backgroundColor: "#fafafa",
    warnColor: "#cd3d56",
    fontColor: "#000000",
    logoUrl: "https://org.example/light.png",
    iconUrl: "https://org.example/light-icon.png",
  },
  darkTheme: {
    primaryColor: "#eeeeee",
    backgroundColor: "#252526",
    warnColor: "#ff3b5b",
    fontColor: "#ffffff",
    logoUrl: "https://org.example/dark.png",
    iconUrl: "https://org.example/dark-icon.png",
  },
  fontUrl: "",
  hideLoginNameSuffix: false,
  disableWatermark: false,
  resourceOwnerType: 0,
  themeMode: 0,
} as unknown as BrandingSettings;

describe("applyTokensToBranding", () => {
  test("overrides lightTheme.primaryColor and keeps lightTheme.backgroundColor from the organisation", () => {
    const tokens: Tokens = {
      light: { primaryColor: "#1b4332" },
    };

    const result = applyTokensToBranding(orgBranding, tokens);

    expect(result?.lightTheme?.primaryColor).toBe("#1b4332");
    expect(result?.lightTheme?.backgroundColor).toBe("#fafafa");
    expect(result?.lightTheme?.logoUrl).toBe("https://org.example/light.png");
  });

  test("returns the same object when tokens are undefined", () => {
    expect(applyTokensToBranding(orgBranding, undefined)).toBe(orgBranding);
    expect(applyTokensToBranding(undefined, undefined)).toBeUndefined();
  });

  test("does not mutate its input", () => {
    const snapshot = structuredClone(orgBranding);
    const tokens: Tokens = {
      light: { primaryColor: "#1b4332", fontColor: "#111111" },
      dark: { backgroundColor: "#0f1210" },
      logoUrl: "https://cdn.example/logo.svg",
      darkLogoUrl: "/themes/custom/logo-dark.svg",
    };

    const result = applyTokensToBranding(orgBranding, tokens);

    expect(result).not.toBe(orgBranding);
    expect(result?.lightTheme).not.toBe(orgBranding.lightTheme);
    expect(result?.darkTheme).not.toBe(orgBranding.darkTheme);
    expect(orgBranding).toEqual(snapshot);
  });

  test("prefixes base path on logo URLs not starting with https://", () => {
    vi.stubEnv("NEXT_PUBLIC_BASE_PATH", "/ui/v2/login");
    const tokens: Tokens = {
      logoUrl: "/themes/acme/logo.svg",
      darkLogoUrl: "https://cdn.example/dark-logo.svg",
    };

    const result = applyTokensToBranding(orgBranding, tokens);

    expect(result?.lightTheme?.logoUrl).toBe("/ui/v2/login/themes/acme/logo.svg");
    expect(result?.darkTheme?.logoUrl).toBe("https://cdn.example/dark-logo.svg");
  });

  test("rejects a colour that could break out of a value and keeps the organisation's", () => {
    const result = applyTokensToBranding(orgBranding, {
      light: {
        primaryColor: "red;}body{display:none",
        backgroundColor: "url(https://evil.example/x)",
        fontColor: "#111111",
      },
    });

    expect(result?.lightTheme?.primaryColor).toBe("#5469d4");
    expect(result?.lightTheme?.backgroundColor).toBe("#fafafa");
    expect(result?.lightTheme?.fontColor).toBe("#111111");
  });

  test.each([
    "javascript:alert(1)",
    "data:image/svg+xml;base64,AAAA",
    "http://cdn.example/logo.svg",
    "//evil.example/logo.svg",
    "/a/../../b.svg",
    "/a\\b.svg",
  ])("rejects the logo URL %s and keeps the organisation's", (logoUrl) => {
    const result = applyTokensToBranding(orgBranding, { logoUrl, darkLogoUrl: logoUrl });

    expect(result?.lightTheme?.logoUrl).toBe("https://org.example/light.png");
    expect(result?.darkTheme?.logoUrl).toBe("https://org.example/dark.png");
  });

  test("builds branding when org branding is undefined and tokens are provided", () => {
    const result = applyTokensToBranding(undefined, {
      light: { primaryColor: "#224466" },
      logoUrl: "themes/acme/logo.svg",
    });

    expect(result?.lightTheme?.primaryColor).toBe("#224466");
    expect(result?.lightTheme?.logoUrl).toBe("/themes/acme/logo.svg");
    expect(result?.darkTheme).toBeUndefined();
  });
});

describe("ThemeTokens", () => {
  test("drops unsafe values and invalid var names, keeps valid vars", () => {
    const { container } = render(
      <ThemeTokens
        tokens={{
          vars: {
            ink: "red;}body{display:none",
            "bad name": "#fff",
          },
        }}
      />,
    );
    expect(container.querySelector("style")).toBeNull();

    const kept = render(
      <ThemeTokens
        tokens={{
          vars: {
            ink: "#151714",
            radius: "12px",
            shadow: "0 24px 70px rgba(28, 31, 23, 0.12)",
            "bad name": "#fff",
            injected: "red;}body{display:none",
          },
        }}
      />,
    );
    const style = kept.container.querySelector("style");
    expect(style).not.toBeNull();
    expect(style?.textContent).toBe(
      "[data-login-theme]{--lt-ink:#151714;--lt-radius:12px;--lt-shadow:0 24px 70px rgba(28, 31, 23, 0.12);}",
    );
  });

  test("returns null when tokens or vars are absent", () => {
    expect(render(<ThemeTokens />).container.firstChild).toBeNull();
    expect(render(<ThemeTokens tokens={{}} />).container.firstChild).toBeNull();
    expect(render(<ThemeTokens tokens={{ vars: {} }} />).container.firstChild).toBeNull();
  });

  test("SAFE_TOKEN_VALUE rejects CSS breakout characters", () => {
    expect(SAFE_TOKEN_VALUE.test("#151714")).toBe(true);
    expect(SAFE_TOKEN_VALUE.test("red;}body{display:none")).toBe(false);
    expect(SAFE_TOKEN_VALUE.test("</style><script>")).toBe(false);
  });
});
