import { findAppByClientId, findAppByKey, type AppEntry } from "./apps";
import { DEFAULT_THEME, type ThemeName } from "./registry";

export type ThemeSource = "app" | "cookie" | "default";

export interface ResolvedTheme {
  app: AppEntry | null;
  theme: ThemeName;
  source: ThemeSource;
}

const STOCK: ResolvedTheme = { app: null, theme: DEFAULT_THEME, source: "default" };

export async function resolveLoginTheme(input: {
  requestId: string | null;
  cookieAppKey: string | null;
  lookupClientId: (authRequestId: string) => Promise<string | undefined>;
}): Promise<ResolvedTheme> {
  const { requestId, cookieAppKey, lookupClientId } = input;

  if (requestId) {
    // A request id decides alone: the cookie never applies to another app's flow.
    if (!requestId.startsWith("oidc_")) return STOCK;
    try {
      const clientId = await lookupClientId(requestId.replace("oidc_", ""));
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
  const entries = new Map<string, { value: string | undefined; expires: number }>();

  return async (id, ctx) => {
    const key = `${scopeOf ? scopeOf(ctx) : ""}\n${id}`;
    const hit = entries.get(key);
    if (hit && hit.expires > Date.now()) return hit.value;
    entries.delete(key);

    const value = await lookup(id, ctx);
    entries.set(key, { value, expires: Date.now() + ttlMs });
    while (entries.size > max) {
      entries.delete(entries.keys().next().value as string);
    }
    return value;
  };
}
