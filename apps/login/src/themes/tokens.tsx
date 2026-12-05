import type { BrandingSettings, Theme } from "@zitadel/proto/zitadel/settings/v2/branding_settings_pb";

export interface ColorTokens {
  primaryColor?: string;
  backgroundColor?: string;
  warnColor?: string;
  fontColor?: string;
}

export interface Tokens {
  light?: ColorTokens;
  dark?: ColorTokens;
  logoUrl?: string;
  darkLogoUrl?: string;
  vars?: Record<string, string>;
}

const TOKEN_NAME_RE = /^[a-z0-9-]+$/;
export const SAFE_TOKEN_VALUE = /^[#a-zA-Z0-9\s.,()%_/-]+$/;

function resolveLogoUrl(url: string): string {
  if (url.startsWith("https://")) {
    return url;
  }
  const basePath = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/$/, "");
  const path = url.startsWith("/") ? url : `/${url}`;
  return `${basePath}${path}`;
}

function mergeTheme(base: Theme | undefined, colors?: ColorTokens, logoUrl?: string): Theme | undefined {
  if (!base && !colors && logoUrl === undefined) {
    return undefined;
  }
  const next: Record<string, unknown> = base ? { ...base } : {};
  if (colors) {
    if (colors.primaryColor !== undefined) next.primaryColor = colors.primaryColor;
    if (colors.backgroundColor !== undefined) next.backgroundColor = colors.backgroundColor;
    if (colors.warnColor !== undefined) next.warnColor = colors.warnColor;
    if (colors.fontColor !== undefined) next.fontColor = colors.fontColor;
  }
  if (logoUrl !== undefined) {
    next.logoUrl = resolveLogoUrl(logoUrl);
  }
  return next as Theme;
}

export function applyTokensToBranding(
  branding: BrandingSettings | undefined,
  tokens: Tokens | undefined,
): BrandingSettings | undefined {
  if (!tokens) {
    return branding;
  }
  const next: Record<string, unknown> = branding ? { ...branding } : {};
  const lightTheme = mergeTheme(branding?.lightTheme, tokens.light, tokens.logoUrl);
  const darkTheme = mergeTheme(branding?.darkTheme, tokens.dark, tokens.darkLogoUrl);
  if (lightTheme !== undefined) next.lightTheme = lightTheme;
  if (darkTheme !== undefined) next.darkTheme = darkTheme;
  return next as BrandingSettings;
}

export function ThemeTokens({ tokens }: { tokens?: Tokens }) {
  if (!tokens?.vars) {
    return null;
  }
  const decls = Object.entries(tokens.vars)
    .filter(([name, value]) => TOKEN_NAME_RE.test(name) && value.trim().length > 0 && SAFE_TOKEN_VALUE.test(value))
    .map(([name, value]) => `--lt-${name}:${value};`)
    .join("");

  if (!decls) {
    return null;
  }

  return <style>{`[data-login-theme]{${decls}}`}</style>;
}
