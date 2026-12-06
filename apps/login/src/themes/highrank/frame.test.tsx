import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, test } from "vitest";
import { HighRankFrame } from "./frame";

afterEach(cleanup);

describe("HighRankFrame", () => {
  test("renders mark and wordmark as a link to app.siteUrl when present", () => {
    render(
      <HighRankFrame
        languageSwitcher={<span data-testid="language" />}
        colorModeSwitch={<span data-testid="color" />}
        app={{ key: "highrank-dev", label: "HighRank", siteUrl: "https://dev-highrank.fnroot.com" }}
      >
        <div data-testid="children" />
      </HighRankFrame>,
    );

    const link = screen.getByRole("link", { name: /HighRank/i });
    expect(link).toHaveAttribute("href", "https://dev-highrank.fnroot.com");
    expect(screen.getByTestId("language")).toBeInTheDocument();
    expect(screen.getByTestId("color")).toBeInTheDocument();
    expect(screen.getByTestId("children")).toBeInTheDocument();
  });

  test("renders wordmark as plain text without a link when app.siteUrl is absent", () => {
    render(
      <HighRankFrame
        languageSwitcher={<span data-testid="language" />}
        colorModeSwitch={<span data-testid="color" />}
        app={{ key: "highrank", label: "HighRank" }}
      >
        <div data-testid="children" />
      </HighRankFrame>,
    );

    expect(screen.queryByRole("link")).toBeNull();
    expect(screen.getByText("HighRank")).toBeInTheDocument();
    expect(screen.getByTestId("language")).toBeInTheDocument();
    expect(screen.getByTestId("color")).toBeInTheDocument();
  });

  test("renders wordmark as plain text without a link when app is null", () => {
    render(
      <HighRankFrame
        languageSwitcher={<span data-testid="language" />}
        colorModeSwitch={<span data-testid="color" />}
        app={null}
      >
        <div data-testid="children" />
      </HighRankFrame>,
    );

    expect(screen.queryByRole("link")).toBeNull();
    expect(screen.getByText("HighRank")).toBeInTheDocument();
  });

  test("renders the app's label as the wordmark, and keeps the H mark", () => {
    render(
      <HighRankFrame
        languageSwitcher={<span data-testid="language" />}
        colorModeSwitch={<span data-testid="color" />}
        app={{ key: "other", label: "Other Product" }}
      >
        <div data-testid="children" />
      </HighRankFrame>,
    );

    expect(screen.getByText("Other Product")).toBeInTheDocument();
    expect(screen.queryByText("HighRank")).toBeNull();
    expect(screen.getByText("H")).toBeInTheDocument();
  });
});
