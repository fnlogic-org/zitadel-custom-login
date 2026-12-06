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

// Hex, rgb()/hsl() or a plain colour name; nothing that could carry url(), a quote or a delimiter.
export const SAFE_COLOR = /^(#[0-9a-fA-F]{3,8}|[a-zA-Z]{3,30}|(?:rgb|hsl)a?\([0-9\s.,%/]{1,40}\))$/;

// A path served by this app: relative or absolute, no scheme, no "//host", no backslash.
const SAFE_LOGO_PATH = /^\/?(?![/\\])[A-Za-z0-9_\-.~%/]+$/;

// Returns undefined for a logo that is neither an https:// URL nor a safe app path.
function resolveLogoUrl(url: string): string | undefined {
  if (url.startsWith("https://")) {
    return /^https:\/\/[^\s\\"'<>()]+$/.test(url) ? url : undefined;
  }
  if (!SAFE_LOGO_PATH.test(url) || url.split("/").includes("..")) {
    return undefined;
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
    for (const field of ["primaryColor", "backgroundColor", "warnColor", "fontColor"] as const) {
      const value = colors[field];
      if (value !== undefined && SAFE_COLOR.test(value)) next[field] = value;
    }
  }
  const logo = logoUrl === undefined ? undefined : resolveLogoUrl(logoUrl);
  if (logo !== undefined) next.logoUrl = logo;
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
