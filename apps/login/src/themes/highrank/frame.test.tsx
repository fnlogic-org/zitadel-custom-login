import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, test } from "vitest";
import { HighRankFrame } from "./frame";

afterEach(cleanup);

const SITE = "https://dev-highrank.fnroot.com";

function renderFrame(app: Parameters<typeof HighRankFrame>[0]["app"]) {
  return render(
    <HighRankFrame
      languageSwitcher={<span data-testid="language" />}
      colorModeSwitch={<span data-testid="color" />}
      app={app}
    >
      <div data-testid="children" />
    </HighRankFrame>,
  );
}

describe("HighRankFrame", () => {
  test("renders the old site header and footer, linked to app.siteUrl, without the switchers", () => {
    renderFrame({ key: "highrank-dev", label: "HighRank", siteUrl: SITE });

    expect(screen.getByRole("link", { name: "HighRank home" })).toHaveAttribute("href", SITE);

    const desktopNav = screen
      .getAllByRole("navigation", { name: "Main navigation" })
      .find((nav) => nav.closest("details") === null)!;
    expect(within(desktopNav).getByRole("link", { name: "Pricing" })).toHaveAttribute("href", `${SITE}/pricing`);
    expect(within(desktopNav).getByRole("link", { name: "Run free audit" })).toHaveAttribute("href", `${SITE}/#audit`);
    expect(within(desktopNav).getByRole("link", { name: "Whitepaper" })).toHaveAttribute("href", `${SITE}/whitepaper`);
    expect(within(desktopNav).getByRole("link", { name: "Contact us" })).toHaveAttribute("href", `${SITE}/contact-us`);
    expect(within(desktopNav).getByRole("link", { name: "Sign in" })).toHaveAttribute("href", `${SITE}/login`);

    expect(screen.getByRole("link", { name: "Back to top" })).toHaveAttribute("href", "#main-content");
    const footer = document.querySelector("footer")!;
    expect(within(footer).getByRole("link", { name: "About" })).toHaveAttribute("href", `${SITE}/about`);
    expect(within(footer).getByRole("link", { name: "Terms" })).toHaveAttribute("href", `${SITE}/legal/terms`);
    expect(within(footer).getByRole("link", { name: "Privacy" })).toHaveAttribute("href", `${SITE}/legal/privacy`);
    expect(screen.getByText("© 2026 HighRank")).toBeInTheDocument();

    expect(screen.queryByTestId("language")).toBeNull();
    expect(screen.queryByTestId("color")).toBeNull();
    expect(screen.getByTestId("children")).toBeInTheDocument();
  });

  test("renders a skip link to the main landmark", () => {
    renderFrame({ key: "highrank-dev", label: "HighRank", siteUrl: SITE });

    expect(screen.getByRole("link", { name: "Skip to content" })).toHaveAttribute("href", "#main-content");
    expect(document.getElementById("main-content")).toHaveAttribute("tabindex", "-1");
  });

  test("the menu is a native disclosure closed by Escape, which returns focus to the summary", () => {
    renderFrame({ key: "highrank-dev", label: "HighRank", siteUrl: SITE });

    const details = document.querySelector("details")!;
    const summary = document.querySelector("summary")!;
    expect(details.hasAttribute("open")).toBe(false);

    details.setAttribute("open", "");
    fireEvent.keyDown(details, { key: "Escape" });

    expect(details.hasAttribute("open")).toBe(false);
    expect(document.activeElement).toBe(summary);
    expect(screen.getAllByRole("navigation", { name: "Main navigation" })).toHaveLength(2);
  });

  test("renders the desktop navigation outside any details element (the disclosure is mobile-only)", () => {
    renderFrame({ key: "highrank-dev", label: "HighRank", siteUrl: SITE });

    const navs = screen.getAllByRole("navigation", { name: "Main navigation" });
    const desktopNav = navs.find((nav) => nav.closest("details") === null);
    const mobileNav = navs.find((nav) => nav.closest("details") !== null);

    expect(desktopNav).toBeDefined();
    expect(desktopNav!.closest("details")).toBeNull();
    expect(within(desktopNav!).getByRole("link", { name: "Pricing" })).toHaveAttribute("href", `${SITE}/pricing`);
    expect(mobileNav).toBeDefined();
    expect(within(mobileNav!).getByRole("link", { name: "Sign in" })).toHaveAttribute("href", `${SITE}/login`);
  });

  test("renders plain brand text and no site links when app.siteUrl is absent", () => {
    renderFrame({ key: "highrank", label: "HighRank" });

    expect(screen.getAllByRole("link")).toHaveLength(1);
    expect(screen.getByRole("link", { name: "Skip to content" })).toBeInTheDocument();
    expect(screen.getAllByText("HighRank").length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText("© 2026 HighRank")).toBeInTheDocument();
    expect(screen.queryByTestId("language")).toBeNull();
    expect(screen.queryByTestId("color")).toBeNull();
  });

  test("renders plain brand text without a link when app is null", () => {
    renderFrame(null);

    expect(screen.getAllByRole("link")).toHaveLength(1);
    expect(screen.getAllByText("HighRank").length).toBeGreaterThanOrEqual(2);
  });

  test("renders the app's label as the wordmark, and keeps the H mark", () => {
    renderFrame({ key: "other", label: "Other Product" });

    expect(screen.getAllByText("Other Product").length).toBeGreaterThanOrEqual(2);
    expect(screen.queryByText("HighRank")).toBeNull();
    expect(screen.getAllByText("H").length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText("© 2026 Other Product")).toBeInTheDocument();
  });
});
