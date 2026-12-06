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
 * Merge order: stock catalogue (en, then the locale), theme copy, app copy, the instance's own hosted
 * texts, the organisation's own hosted texts. The hosted texts must be the ones an admin set, fetched
 * with ignore_inheritance, so an admin text wins even when it equals the stock wording.
 * mergeMessages skips keys that would change an object's prototype.
 */
export async function composeMessages(
  stock: Messages,
  theme: Theme,
  app: AppEntry | null,
  locale: string,
  instanceTexts: Record<string, unknown> | null | undefined,
  organisationTexts: Record<string, unknown> | null | undefined,
): Promise<Messages> {
  return mergeMessages(stock, await loadCopy(theme, app, locale), instanceTexts, organisationTexts) as Messages;
}
