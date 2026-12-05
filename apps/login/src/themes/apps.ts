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

export const appEntries: AppEntry[] = [];

export function findAppByClientId(id: string): AppEntry | undefined {
  return appEntries.find((a) => a.clientId === id);
}

export function findAppByKey(key: string): AppEntry | undefined {
  return appEntries.find((a) => a.key === key);
}
