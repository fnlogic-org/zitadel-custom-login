import { NextRequest, NextResponse } from "next/server";
import { describe, expect, test, vi } from "vitest";

const entry = vi.hoisted(() => ({ key: "demo", clientId: "client-1", theme: "zitadel" as const, label: "Demo" }));

vi.mock("./apps", () => ({
  appEntries: [entry],
  findAppByClientId: (id: string) => (id === entry.clientId ? entry : undefined),
  findAppByKey: (key: string) => (key === entry.key ? entry : undefined),
}));

import { applyLoginTheme, LOGIN_APP_COOKIE } from "./proxy-theme";

const lookup = async () => "client-1";

function req(url: string, headers: Record<string, string> = {}) {
  return new NextRequest(url, { headers });
}

describe("applyLoginTheme", () => {
  test("incoming x-login-* headers cannot choose the theme", async () => {
    const request = req("http://localhost/login", { "x-login-app": "demo", "x-login-theme": "evil" });
    const h = new Headers(request.headers);
    await applyLoginTheme(request, h, lookup);
    expect(h.get("x-login-app")).toBe("");
    expect(h.get("x-login-theme")).toBe("zitadel");
  });

  test("sets the pathname header", async () => {
    const request = req("http://localhost/password?x=1");
    const h = new Headers(request.headers);
    await applyLoginTheme(request, h, lookup);
    expect(h.get("x-login-pathname")).toBe(request.nextUrl.pathname);
  });

  test("sets the cookie only when the app came from the request id", async () => {
    const request = req("http://localhost/login?requestId=oidc_x", { "x-forwarded-proto": "https" });
    const h = new Headers(request.headers);
    const decorate = await applyLoginTheme(request, h, lookup);
    expect(h.get("x-login-app")).toBe("demo");
    const res = NextResponse.next();
    decorate(res);
    const c = res.cookies.get(LOGIN_APP_COOKIE);
    expect(c).toMatchObject({ value: "demo", httpOnly: true, sameSite: "lax", secure: true, path: "/", maxAge: 14400 });
  });

  test("does not set the cookie for cookie or default sources", async () => {
    const request = req("http://localhost/password", { cookie: `${LOGIN_APP_COOKIE}=demo` });
    const h = new Headers(request.headers);
    const decorate = await applyLoginTheme(request, h, lookup);
    expect(h.get("x-login-app")).toBe("demo");
    const res = NextResponse.next();
    decorate(res);
    expect(res.cookies.get(LOGIN_APP_COOKIE)).toBeUndefined();
  });

  test("a failing lookup falls back to stock headers and no cookie", async () => {
    const request = req("http://localhost/login?requestId=oidc_x");
    const h = new Headers(request.headers);
    const decorate = await applyLoginTheme(request, h, async () => {
      throw new Error("down");
    });
    expect(h.get("x-login-theme")).toBe("zitadel");
    const res = NextResponse.next();
    decorate(res);
    expect(res.cookies.get(LOGIN_APP_COOKIE)).toBeUndefined();
  });
});
