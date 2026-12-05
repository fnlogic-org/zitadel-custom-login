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
    backgroundColor: "#f4f3ee",
    warnColor: "#b42318",
    fontColor: "#151714",
  },
  dark: {
    primaryColor: "#d7f36b",
    backgroundColor: "#151714",
    fontColor: "#fffefa",
  },
  vars: {
    page: "#f4f3ee",
    card: "#fffefa",
    line: "#dddcd3",
    ink: "#151714",
    muted: "#686b62",
    "input-bg": "#f8f7f1",
    "lime-dark": "#a8ce2c",
    danger: "#b42318",
    "dark-page": "#151714",
    "dark-card": "#20241d",
    "dark-line": "#3f463c",
    "dark-text": "#fffefa",
    "dark-primary": "#d7f36b",
    "dark-muted": "#bfc4b5",
    "dark-input-border": "#555d49",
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
