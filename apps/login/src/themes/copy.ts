import "server-only";

import { mergeMessages } from "@/lib/server/merge-messages";
import type { AppEntry } from "./apps";
import type { Messages, Theme } from "./contract";

export async function loadCopy(theme: Theme, app: AppEntry | null, locale: string): Promise<Messages> {
  const themeLoader = theme.copy?.[locale] ?? theme.copy?.en;
  const themeCopy = themeLoader ? (await themeLoader()).default : undefined;
  const appCopy = app?.copy?.[locale] ?? app?.copy?.en;
  return mergeMessages(themeCopy, appCopy) as Messages;
}
