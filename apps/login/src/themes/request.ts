import "server-only";

import { headers } from "next/headers";
import { findAppByKey, type AppEntry } from "./apps";
import type { ScreenName, Theme } from "./contract";
import { LOGIN_APP_HEADER, LOGIN_PATHNAME_HEADER, LOGIN_THEME_HEADER } from "./proxy-theme";
import { DEFAULT_THEME, isThemeName, loadTheme, type ThemeName } from "./registry";
import { FALLBACK_SCREEN, screenFromPathname } from "./screens";

export { LOGIN_APP_HEADER, LOGIN_PATHNAME_HEADER, LOGIN_THEME_HEADER };

export async function getRequestTheme(): Promise<{
  name: ThemeName;
  theme: Theme;
  appKey: string | null;
  app: AppEntry | null;
  screen: ScreenName;
}> {
  let themeHeader: string | null = null;
  let pathname: string | null = null;
  let appHeader: string | null = null;
  try {
    const h = await headers();
    themeHeader = h.get(LOGIN_THEME_HEADER);
    pathname = h.get(LOGIN_PATHNAME_HEADER);
    appHeader = h.get(LOGIN_APP_HEADER);
  } catch {
    // No request scope (e.g. unit-test render): fall through to the defaults.
  }

  const name = themeHeader && isThemeName(themeHeader) ? themeHeader : DEFAULT_THEME;
  return {
    name,
    theme: await loadTheme(name),
    appKey: appHeader || null,
    app: (appHeader && findAppByKey(appHeader)) || null,
    screen: (pathname && screenFromPathname(pathname)) || FALLBACK_SCREEN,
  };
}
