import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, test } from "vitest";
import { SCREEN_NAMES } from "./contract";
import { SCREEN_ROUTES, screenFromPathname } from "./screens";

const loginDir = path.resolve(__dirname, "../app/(login)");

// The root page only redirects to /loginname and renders nothing, so it has no screen. It is a named
// exception, and a test below fails if it ever renders anything.
const ROOT_PAGE = "/";

// Route patterns exactly as the folders read, e.g. "/otp/[method]/set"; the root page reads "/".
function pagePatterns(dir: string = loginDir): string[] {
  return (readdirSync(dir, { recursive: true, encoding: "utf8" }) as string[])
    .map((entry) => entry.split(path.sep).join("/"))
    .filter((entry) => entry === "page.tsx" || entry.endsWith("/page.tsx"))
    .map((entry) => (entry === "page.tsx" ? ROOT_PAGE : "/" + entry.slice(0, -"/page.tsx".length)));
}

describe("SCREEN_ROUTES", () => {
  test("has exactly one entry per page on disk", () => {
    const onDisk = pagePatterns();
    expect(onDisk.length).toBeGreaterThan(0);
    expect([...Object.keys(SCREEN_ROUTES), ROOT_PAGE].sort()).toEqual([...onDisk].sort());
  });

  test("the root page is inventoried and still only redirects", () => {
    expect(pagePatterns()).toContain(ROOT_PAGE);
    const source = readFileSync(path.join(loginDir, "page.tsx"), "utf8");
    expect(source).toContain('redirect("/loginname")');
    expect(source).not.toMatch(/return\s*[(<]/);
  });

  test("a page missing from the table is detected", () => {
    const onDisk = [...pagePatterns(), "/otp/new"];
    expect([...Object.keys(SCREEN_ROUTES), ROOT_PAGE].sort()).not.toEqual(onDisk.sort());
  });

  test("values are exactly SCREEN_NAMES", () => {
    const values = Object.values(SCREEN_ROUTES);
    expect(new Set(values).size).toBe(values.length);
    expect([...values].sort()).toEqual([...SCREEN_NAMES].sort());
  });
});

describe("screenFromPathname", () => {
  test.each([
    ["/loginname", "loginname"],
    ["/otp/time-based", "otp"],
    ["/otp/time-based/set", "otp-set"],
    ["/idp/google/failure", "idp-failure"],
    ["/idp/ldap", "idp-ldap"],
    ["/idp", "idp"],
    ["/device/consent", "device-consent"],
    ["/verify/success", "verify-success"],
  ])("%s -> %s", (pathname, screen) => {
    expect(screenFromPathname(pathname)).toBe(screen);
  });

  test("every table pattern resolves to its own screen", () => {
    for (const [pattern, screen] of Object.entries(SCREEN_ROUTES)) {
      const sample = pattern.replace("[provider]", "google").replace("[method]", "time-based");
      expect(screenFromPathname(sample), pattern).toBe(screen);
    }
  });

  test.each(["/nope", "/otp//set", "/otp/time-based/nope", "/"])("%s is undefined", (pathname) => {
    expect(screenFromPathname(pathname)).toBeUndefined();
  });
});
