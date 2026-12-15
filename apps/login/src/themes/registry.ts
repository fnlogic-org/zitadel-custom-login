import type { Theme } from "./contract";

export const themes = {
  zitadel: () => import("./zitadel/theme"),
  highrank: () => import("./highrank/theme"),
} satisfies Record<string, () => Promise<{ theme: Theme }>>;

export type ThemeName = keyof typeof themes;

export const DEFAULT_THEME: ThemeName = "zitadel";

export function isThemeName(v: string): v is ThemeName {
  return Object.prototype.hasOwnProperty.call(themes, v);
}

export async function loadTheme(name: ThemeName): Promise<Theme> {
  return (await themes[name]()).theme;
}
