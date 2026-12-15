import type { Messages } from "./contract";
import type { ThemeName } from "./registry";
import type { Tokens } from "./tokens";

export interface AppEntry {
  key: string;
  registration: boolean;
  theme: ThemeName;
  label: string;
  siteUrl: string;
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

const apps: Record<string, Omit<AppEntry, "key">> = {
  "deed-tools-web": { theme: "zitadel", registration: false, label: "Deed Tools", siteUrl: "https://deed-tools.thanuassociates.in" },
  "deed-tools-local": {
    theme: "zitadel",
    registration: false,
    label: "Deed Tools",
    siteUrl: "https://deed-tools.thanuassociates.in",
  },
  "attendance-thanu-web": {
    theme: "zitadel",
    registration: false,
    label: "Thanu Attendance",
    siteUrl: "https://attendance-thanu.thanuassociates.in",
  },
  "attendance-thanu-local": {
    theme: "zitadel",
    registration: false,
    label: "Thanu Attendance",
    siteUrl: "https://attendance-thanu.thanuassociates.in",
  },
  "gst-web": { theme: "zitadel", registration: false, label: "GST", siteUrl: "https://gst.thanuassociates.in" },
  "itr360-web": { theme: "zitadel", registration: false, label: "ITR360", siteUrl: "https://itr.thanuassociates.in" },
  "vii-ventures-web": { theme: "zitadel", registration: false, label: "VII Ventures", siteUrl: "https://vii.fnlogic.com" },
  "vii-ventures-local": { theme: "zitadel", registration: false, label: "VII Ventures", siteUrl: "https://vii.fnlogic.com" },
  "highrank-web": {
    theme: "highrank",
    registration: true,
    label: "HighRank",
    siteUrl: "https://highrank.fnroot.com",
    tokens: HIGHRANK_TOKENS,
  },
  "highrank-local": {
    theme: "highrank",
    registration: false,
    label: "HighRank",
    siteUrl: "https://highrank.fnroot.com",
    tokens: HIGHRANK_TOKENS,
  },
  "projekt-colors-web": {
    theme: "zitadel",
    registration: false,
    label: "Projekt Colors",
    siteUrl: "https://projekt-colors.fnroot.com",
  },
  "projekt-colors-local": {
    theme: "zitadel",
    registration: false,
    label: "Projekt Colors",
    siteUrl: "https://projekt-colors.fnroot.com",
  },
};

export const appEntries: AppEntry[] = Object.entries(apps).map(([key, entry]) => ({ key, ...entry }));

export function findAppByKey(key: string): AppEntry | undefined {
  return appEntries.find((app) => app.key === key);
}
