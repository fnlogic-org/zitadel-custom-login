import { readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, test } from "vitest";
import { SCREEN_NAMES } from "./contract";
import { screenFromPathname } from "./screens";

const loginDir = path.resolve(__dirname, "../app/(login)");

function pagePathnames(): string[] {
  return (readdirSync(loginDir, { recursive: true, encoding: "utf8" }) as string[])
    .map((entry) => entry.split(path.sep).join("/"))
    .filter((entry) => entry.endsWith("/page.tsx"))
    .map((entry) => "/" + entry.slice(0, -"/page.tsx".length));
}

function withSamples(pathname: string): string {
  return pathname.replace("[provider]", "google").replace("[method]", "time-based");
}

describe("screenFromPathname", () => {
  test("every login page maps to a screen and no screen name is unused", () => {
    const pathnames = pagePathnames();
    expect(pathnames.length).toBeGreaterThan(0);

    const unmapped = pathnames.filter((p) => screenFromPathname(withSamples(p)) === undefined);
    expect(unmapped).toEqual([]);

    const used = new Set(pathnames.map((p) => screenFromPathname(withSamples(p))));
    expect([...used].sort()).toEqual([...SCREEN_NAMES].sort());
  });

  test("unknown pathname is undefined", () => {
    expect(screenFromPathname("/nope")).toBeUndefined();
  });
});
