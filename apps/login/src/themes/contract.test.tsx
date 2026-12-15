import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, test, vi } from "vitest";
import { SCREEN_NAMES } from "./contract";
import { loadTheme, themes, type ThemeName } from "./registry";

vi.mock("next-themes", () => ({
  useTheme: () => ({ setTheme: vi.fn(), resolvedTheme: "light", theme: "light" }),
}));

vi.mock("@/lib/theme-hooks", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/theme-hooks")>()),
  useResponsiveLayout: () => ({ isSideBySide: false }),
}));

afterEach(cleanup);

test("highrank forces light colours and places registration after the IdP block; zitadel keeps the defaults", async () => {
  const highrank = await loadTheme("highrank");
  const zitadel = await loadTheme("zitadel");

  expect(highrank.colorScheme).toBe("light");
  expect(highrank.placeRegistrationAfterIdp).toBe(true);
  expect(highrank.idpLabelsFromCopy).toBe(true);
  expect(zitadel.colorScheme).toBeUndefined();
  expect(zitadel.placeRegistrationAfterIdp).toBeUndefined();
  expect(zitadel.idpLabelsFromCopy).toBeUndefined();
});

describe.each(Object.keys(themes) as ThemeName[])("theme %s", (name) => {
  test("Frame renders each slot exactly once", async () => {
    const { Frame } = await loadTheme(name);
    render(
      <Frame
        languageSwitcher={<span data-testid="language" />}
        colorModeSwitch={<span data-testid="color" />}
        app={{ key: "t", label: "T", siteUrl: "https://example.test" }}
      >
        <span data-testid="children" />
      </Frame>,
    );
    expect(screen.getAllByTestId("children")).toHaveLength(1);
    // The highrank frame matches the old site page, which has no language or colour switchers.
    const switcherCount = name === "highrank" ? 0 : 1;
    for (const id of ["language", "color"]) {
      expect(screen.queryAllByTestId(id)).toHaveLength(switcherCount);
    }
  });

  test.each(SCREEN_NAMES)("screen %s renders each slot exactly once", async (screenName) => {
    const theme = await loadTheme(name);
    const Layout = theme.screens[screenName];
    render(
      <Layout intro={<span data-testid="intro" />} form={<span data-testid="form" />} logo={<span data-testid="logo" />} />,
    );
    for (const id of ["intro", "form", "logo"]) {
      expect(screen.getAllByTestId(id)).toHaveLength(1);
    }
  });
});
