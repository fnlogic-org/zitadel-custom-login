import { ThemeProvider } from "@/components/theme-provider";
import { cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { theme } from "./theme";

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

describe("highrank forced light colour scheme", () => {
  test("the highrank theme declares colorScheme light", () => {
    expect(theme.colorScheme).toBe("light");
  });

  test("renders light under a dark system preference when forced, without overwriting the saved preference", () => {
    mockMatchMedia(true);
    localStorage.setItem("cp-theme", "dark");

    render(
      <ThemeProvider forcedTheme={theme.colorScheme}>
        <span>content</span>
      </ThemeProvider>,
    );

    // next-themes maps only "dark" to a class (value={{ dark: "dark" }}), so light is the absence of it.
    expect(document.documentElement.classList.contains("dark")).toBe(false);
    expect(localStorage.getItem("cp-theme")).toBe("dark");
  });

  test("keeps the system preference when no theme is forced", () => {
    mockMatchMedia(true);

    render(
      <ThemeProvider>
        <span>content</span>
      </ThemeProvider>,
    );

    expect(document.documentElement.classList.contains("dark")).toBe(true);
  });
});
