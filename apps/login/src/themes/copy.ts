import "server-only";

import { mergeMessages } from "@/lib/server/merge-messages";
import type { AppEntry } from "./apps";
import type { Messages, Theme } from "./contract";

/**
 * The hosted login translations carry every text, so an organisation that customised nothing still
 * sends the stock wording, which would beat the theme's copy. Keeps only the texts that differ from
 * the stock catalogue, those are the organisation's own.
 */
export function organisationTexts(hosted: Record<string, unknown> | null | undefined, stock: Record<string, unknown>): Messages {
  const result: Messages = {};
  for (const [key, value] of Object.entries(hosted ?? {})) {
    const base = Object.hasOwn(stock, key) ? stock[key] : undefined;
    if (value !== null && typeof value === "object" && !Array.isArray(value)) {
      const nested = organisationTexts(value as Record<string, unknown>, base !== null && typeof base === "object" ? (base as Record<string, unknown>) : {});
      if (Object.keys(nested).length) result[key] = nested;
    } else if (typeof value === "string" && value !== base) {
      result[key] = value;
    }
  }
  return result;
}

export async function loadCopy(theme: Theme, app: AppEntry | null, locale: string): Promise<Messages> {
  const themeLoader = theme.copy?.[locale] ?? theme.copy?.en;
  const themeCopy = themeLoader ? (await themeLoader()).default : undefined;
  const appCopy = app?.copy?.[locale] ?? app?.copy?.en;
  return mergeMessages(themeCopy, appCopy) as Messages;
}
