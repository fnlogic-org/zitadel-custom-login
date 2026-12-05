import type { NextRequest, NextResponse } from "next/server";
import { DEFAULT_THEME } from "./registry";
import { resolveLoginTheme, type ResolvedTheme } from "./resolve";

// Defined here, not in request.ts: that module is server-only and the proxy must not import it.
export const LOGIN_APP_HEADER = "x-login-app";
export const LOGIN_THEME_HEADER = "x-login-theme";
export const LOGIN_PATHNAME_HEADER = "x-login-pathname";

export const LOGIN_APP_COOKIE = "login-app";

const COOKIE_MAX_AGE_SECONDS = 14_400;

export async function applyLoginTheme(
  request: NextRequest,
  requestHeaders: Headers,
  lookupClientId: (authRequestId: string) => Promise<string | undefined>,
): Promise<(response: NextResponse) => void> {
  for (const name of Array.from(requestHeaders.keys())) {
    if (name.toLowerCase().startsWith("x-login-")) requestHeaders.delete(name);
  }

  const { pathname } = request.nextUrl;
  if (pathname.startsWith("/_next/") || /\.[^/]+$/.test(pathname)) return () => {};

  let resolved: ResolvedTheme = { app: null, theme: DEFAULT_THEME, source: "default" };
  try {
    resolved = await resolveLoginTheme({
      requestId: request.nextUrl.searchParams.get("requestId"),
      cookieAppKey: request.cookies.get(LOGIN_APP_COOKIE)?.value ?? null,
      lookupClientId,
    });
  } catch {
    // Keep the stock theme.
  }

  requestHeaders.set(LOGIN_APP_HEADER, resolved.app?.key ?? "");
  requestHeaders.set(LOGIN_THEME_HEADER, resolved.theme);
  requestHeaders.set(LOGIN_PATHNAME_HEADER, request.nextUrl.pathname);

  return (response) => {
    if (resolved.source !== "app" || !resolved.app) return;
    const forwarded = request.headers.get("x-forwarded-proto");
    response.cookies.set(LOGIN_APP_COOKIE, resolved.app.key, {
      httpOnly: true,
      sameSite: "lax",
      secure: forwarded ? forwarded.split(",")[0].trim() === "https" : request.nextUrl.protocol === "https:",
      path: process.env.NEXT_PUBLIC_BASE_PATH || "/",
      maxAge: COOKIE_MAX_AGE_SECONDS,
    });
  };
}
