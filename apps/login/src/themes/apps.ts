import type { Messages } from "./contract";
import type { ThemeName } from "./registry";
import type { Tokens } from "./tokens";

export interface AppEntry {
  key: string;
  clientId: string;
  theme: ThemeName;
  label: string;
  siteUrl?: string;
  copy?: Partial<Record<string, Messages>>;
  tokens?: Tokens;
}

export const HIGHRANK_TOKENS: Tokens = {
  light: {
    primaryColor: "#151714",
    backgroundColor: "#f6f5ef",
    warnColor: "#b42318",
    fontColor: "#151714",
  },
  dark: {
    primaryColor: "#151714",
    backgroundColor: "#f6f5ef",
    warnColor: "#b42318",
    fontColor: "#151714",
  },
  vars: {
    page: "#f6f5ef",
    card: "#fffefa",
    line: "#dddcd3",
    ink: "#151714",
    muted: "#686b62",
    "input-bg": "#f8f7f1",
    lime: "#d8ff62",
    "lime-dark": "#a8ce2c",
    danger: "#b42318",
    "dark-page": "#f6f5ef",
    "dark-card": "#fffefa",
    "dark-line": "#dddcd3",
    "dark-text": "#151714",
    "dark-primary": "#151714",
    "dark-muted": "#686b62",
    "dark-input-border": "#dddcd3",
  },
};

export const appEntries: AppEntry[] = [
  {
    key: "highrank-dev",
    clientId: "397822876746579972",
    theme: "highrank",
    label: "HighRank",
    siteUrl: "https://dev-highrank.fnroot.com",
    tokens: HIGHRANK_TOKENS,
  },
  {
    key: "highrank-prod",
    clientId: "397828085283553286",
    theme: "highrank",
    label: "HighRank",
    siteUrl: "https://highrank.fnroot.com",
    tokens: HIGHRANK_TOKENS,
  },
];

export function findAppByClientId(id: string): AppEntry | undefined {
  return appEntries.find((a) => a.clientId === id);
}

export function findAppByKey(key: string): AppEntry | undefined {
  return appEntries.find((a) => a.key === key);
}
