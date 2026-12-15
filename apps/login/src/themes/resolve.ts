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

export type ClientIdLookup = (authRequestId: string, signal?: AbortSignal) => Promise<string | undefined>;

// The signal is aborted at the timeout so the API call is cancelled, not left running.
async function lookupWithTimeout(
  lookupClientId: ClientIdLookup,
  authRequestId: string,
  timeoutMs: number,
): Promise<string | undefined> {
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      lookupClientId(authRequestId, controller.signal),
      new Promise<undefined>((resolve) => {
        timer = setTimeout(() => {
          controller.abort();
          resolve(undefined);
        }, timeoutMs);
      }),
    ]);
  } finally {
    if (timer !== undefined) clearTimeout(timer);
  }
}

export async function resolveLoginTheme(input: {
  requestId: string | null;
  cookieAppKey: string | null;
  lookupClientId: ClientIdLookup;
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
  lookup: (id: string, ctx?: C, signal?: AbortSignal) => Promise<string | undefined>,
  opts: { ttlMs?: number; max?: number; scopeOf?: (ctx?: C) => string } = {},
): (id: string, ctx?: C, signal?: AbortSignal) => Promise<string | undefined> {
  const { ttlMs = 600_000, max = 1_000, scopeOf } = opts;
  const entries = new Map<string, { value: string; expires: number }>();

  return async (id, ctx, signal) => {
    const key = `${scopeOf ? scopeOf(ctx) : ""}\n${id}`;
    const hit = entries.get(key);
    if (hit && hit.expires > Date.now()) return hit.value;
    entries.delete(key);

    const value = await lookup(id, ctx, signal);
    if (value !== undefined) {
      entries.set(key, { value, expires: Date.now() + ttlMs });
      while (entries.size > max) {
        entries.delete(entries.keys().next().value as string);
      }
    }
    return value;
  };
}
