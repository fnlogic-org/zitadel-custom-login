import { ThemeProvider } from "@/components/theme-provider";
import { cleanup, render } from "@testing-library/react";
import { ThemeMode, type BrandingSettings } from "@zitadel/proto/zitadel/settings/v2/branding_settings_pb";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { ThemeWrapper } from "./theme-wrapper";

const darkBranding = { themeMode: ThemeMode.DARK } as unknown as BrandingSettings;

function mockMatchMedia(prefersDark: boolean) {
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: query.includes("prefers-color-scheme: dark") ? prefersDark : false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

beforeEach(() => {
  localStorage.clear();
  document.documentElement.className = "";
});

afterEach(() => {
  cleanup();
  document.documentElement.className = "";
});

describe("ThemeWrapper branding mode", () => {
  test("skips the branding side effects while a theme is forced: no dark class, saved preference untouched", () => {
    mockMatchMedia(false);
    localStorage.setItem("cp-theme", "light");

    render(
      <ThemeProvider forcedTheme="light">
        <ThemeWrapper branding={darkBranding}>
          <span>content</span>
        </ThemeWrapper>
      </ThemeProvider>,
    );

    expect(document.documentElement.classList.contains("dark")).toBe(false);
    expect(localStorage.getItem("cp-theme")).toBe("light");
  });

  test("applies the branding mode when no theme is forced", () => {
    mockMatchMedia(false);

    render(
      <ThemeProvider>
        <ThemeWrapper branding={darkBranding}>
          <span>content</span>
        </ThemeWrapper>
      </ThemeProvider>,
    );

    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(localStorage.getItem("cp-theme")).toBe("dark");
  });
});
