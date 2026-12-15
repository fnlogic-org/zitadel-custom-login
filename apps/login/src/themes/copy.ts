import "server-only";

import { mergeMessages } from "@/lib/server/merge-messages";
import type { AppEntry } from "./apps";
import type { Messages, Theme } from "./contract";

/** Theme and app copy apply only to the locale they are written for, never as a fallback into another one. */
export async function loadCopy(theme: Theme, app: AppEntry | null, locale: string): Promise<Messages> {
  const themeLoader = theme.copy?.[locale];
  const themeCopy = themeLoader ? (await themeLoader()).default : undefined;
  const appCopy = app?.copy?.[locale];
  return mergeMessages(themeCopy, appCopy) as Messages;
}

/**
 * Merge order: stock catalogue (en, then the locale), the inherited hosted texts (upstream's call, with
 * system defaults), theme copy, app copy, the instance's own hosted texts, the organisation's own hosted
 * texts. The last two must be the ones an admin set, fetched with ignore_inheritance, so an admin text
 * wins over theme copy even when it equals the stock wording. Without theme or app copy the result is
 * exactly upstream's. The own texts count only as a pair (a failed fetch is undefined; an absent
 * organisation is an empty object). If either is missing, theme and app copy are dropped as well and the
 * result is exactly upstream's. mergeMessages skips keys that would change an object's prototype.
 */
export async function composeMessages(
  stock: Messages,
  inheritedTexts: Record<string, unknown> | null | undefined,
  theme: Theme,
  app: AppEntry | null,
  locale: string,
  instanceTexts: Record<string, unknown> | null | undefined,
  organisationTexts: Record<string, unknown> | null | undefined,
): Promise<Messages> {
  // Without copy, or when the own-text pair is incomplete, the result is upstream's: the inherited
  // texts already hold the instance and organisation texts in the right order, and theme or app copy
  // laid over them could hide an administrator's text.
  if (!hasCopy(theme, app, locale) || !instanceTexts || !organisationTexts) {
    return mergeMessages(stock, inheritedTexts) as Messages;
  }
  return mergeMessages(
    stock,
    inheritedTexts,
    await loadCopy(theme, app, locale),
    instanceTexts,
    organisationTexts,
  ) as Messages;
}

export function hasCopy(theme: Theme, app: AppEntry | null, locale: string): boolean {
  return Boolean(theme.copy?.[locale] || app?.copy?.[locale]);
}
