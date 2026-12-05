import { findAppByClientId, findAppByKey, type AppEntry } from "./apps";
import { DEFAULT_THEME, type ThemeName } from "./registry";

export type ThemeSource = "app" | "cookie" | "default";

export interface ResolvedTheme {
  app: AppEntry | null;
  theme: ThemeName;
  source: ThemeSource;
}

export const CLIENT_ID_LOOKUP_TIMEOUT_MS = 1500;

const STOCK: ResolvedTheme = { app: null, theme: DEFAULT_THEME, source: "default" };

async function lookupWithTimeout(
  lookupClientId: (authRequestId: string) => Promise<string | undefined>,
  authRequestId: string,
  timeoutMs: number,
): Promise<string | undefined> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      lookupClientId(authRequestId),
      new Promise<undefined>((resolve) => {
        timer = setTimeout(() => resolve(undefined), timeoutMs);
      }),
    ]);
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
}

export async function resolveLoginTheme(input: {
  requestId: string | null;
  cookieAppKey: string | null;
  lookupClientId: (authRequestId: string) => Promise<string | undefined>;
  timeoutMs?: number;
}): Promise<ResolvedTheme> {
  const { requestId, cookieAppKey, lookupClientId, timeoutMs = CLIENT_ID_LOOKUP_TIMEOUT_MS } = input;

  if (requestId) {
    // A request id decides alone: the cookie never applies to another app's flow.
    if (!requestId.startsWith("oidc_")) return STOCK;
    try {
      const clientId = await lookupWithTimeout(lookupClientId, requestId.replace("oidc_", ""), timeoutMs);
      const app = clientId ? findAppByClientId(clientId) : undefined;
      return app ? { app, theme: app.theme, source: "app" } : STOCK;
    } catch {
      return STOCK;
    }
  }

  const app = cookieAppKey ? findAppByKey(cookieAppKey) : undefined;
  return app ? { app, theme: app.theme, source: "cookie" } : STOCK;
}

export function createClientIdCache<C = undefined>(
  lookup: (id: string, ctx?: C) => Promise<string | undefined>,
  opts: { ttlMs?: number; max?: number; scopeOf?: (ctx?: C) => string } = {},
): (id: string, ctx?: C) => Promise<string | undefined> {
  const { ttlMs = 600_000, max = 1_000, scopeOf } = opts;
  const entries = new Map<string, { value: string; expires: number }>();

  return async (id, ctx) => {
    const key = `${scopeOf ? scopeOf(ctx) : ""}\n${id}`;
    const hit = entries.get(key);
    if (hit && hit.expires > Date.now()) return hit.value;
    entries.delete(key);

    const value = await lookup(id, ctx);
    if (value !== undefined) {
      entries.set(key, { value, expires: Date.now() + ttlMs });
      while (entries.size > max) {
        entries.delete(entries.keys().next().value as string);
      }
    }
    return value;
  };
}
