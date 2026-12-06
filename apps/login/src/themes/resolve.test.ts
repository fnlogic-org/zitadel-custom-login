import { beforeEach, describe, expect, test, vi } from "vitest";

const entry = vi.hoisted(() => ({ key: "demo", clientId: "client-1", theme: "zitadel" as const, label: "Demo" }));

vi.mock("./apps", () => ({
  appEntries: [entry],
  findAppByClientId: (id: string) => (id === entry.clientId ? entry : undefined),
  findAppByKey: (key: string) => (key === entry.key ? entry : undefined),
}));

import { CLIENT_ID_LOOKUP_TIMEOUT_MS, createClientIdCache, resolveLoginTheme } from "./resolve";

const unknownApp = { app: null, theme: "zitadel", source: "default" };

describe("resolveLoginTheme", () => {
  beforeEach(() => vi.useRealTimers());
  test("oidc request with a registered client uses the app", async () => {
    const r = await resolveLoginTheme({
      requestId: "oidc_x",
      cookieAppKey: null,
      lookupClientId: async () => "client-1",
    });
    expect(r).toEqual({ app: entry, theme: "zitadel", source: "app" });
  });

  test("oidc request with an unregistered client ignores another app's cookie", async () => {
    const r = await resolveLoginTheme({
      requestId: "oidc_x",
      cookieAppKey: "demo",
      lookupClientId: async () => "other",
    });
    expect(r).toEqual(unknownApp);
  });

  test.each(["saml_x", "device_x"])("%s ignores the cookie", async (requestId) => {
    const lookup = vi.fn(async () => "client-1");
    const r = await resolveLoginTheme({ requestId, cookieAppKey: "demo", lookupClientId: lookup });
    expect(r).toEqual(unknownApp);
    expect(lookup).not.toHaveBeenCalled();
  });

  test("no request id and a known cookie uses the cookie app", async () => {
    const r = await resolveLoginTheme({ requestId: null, cookieAppKey: "demo", lookupClientId: async () => undefined });
    expect(r).toEqual({ app: entry, theme: "zitadel", source: "cookie" });
  });

  test("no request id and an unknown cookie is stock", async () => {
    const r = await resolveLoginTheme({ requestId: null, cookieAppKey: "gone", lookupClientId: async () => undefined });
    expect(r).toEqual(unknownApp);
  });

  test("no request id and no cookie is stock", async () => {
    const r = await resolveLoginTheme({ requestId: null, cookieAppKey: null, lookupClientId: async () => undefined });
    expect(r).toEqual(unknownApp);
  });

  test("a throwing lookup gives the stock theme", async () => {
    const r = await resolveLoginTheme({
      requestId: "oidc_x",
      cookieAppKey: "demo",
      lookupClientId: async () => {
        throw new Error("zitadel down");
      },
    });
    expect(r).toEqual(unknownApp);
  });

  test("a stalled lookup times out to the stock theme", async () => {
    expect(CLIENT_ID_LOOKUP_TIMEOUT_MS).toBe(1500);
    vi.useFakeTimers();
    const pending = resolveLoginTheme({
      requestId: "oidc_x",
      cookieAppKey: "demo",
      lookupClientId: () => new Promise(() => {}),
    });
    await vi.advanceTimersByTimeAsync(CLIENT_ID_LOOKUP_TIMEOUT_MS);
    expect(await pending).toEqual(unknownApp);
  });

  test("a timed-out lookup's signal is aborted, and a finished lookup's is not", async () => {
    vi.useFakeTimers();
    let stalled: AbortSignal | undefined;
    const pending = resolveLoginTheme({
      requestId: "oidc_x",
      cookieAppKey: null,
      lookupClientId: (_id, signal) => {
        stalled = signal;
        return new Promise(() => {});
      },
    });
    await vi.advanceTimersByTimeAsync(CLIENT_ID_LOOKUP_TIMEOUT_MS);
    expect(await pending).toEqual(unknownApp);
    expect(stalled).toBeDefined();
    expect(stalled?.aborted).toBe(true);

    let finished: AbortSignal | undefined;
    await resolveLoginTheme({
      requestId: "oidc_x",
      cookieAppKey: null,
      lookupClientId: async (_id, signal) => {
        finished = signal;
        return "client-1";
      },
    });
    expect(finished?.aborted).toBe(false);
  });

  test("empty requestId is treated as absent so the cookie applies", async () => {
    const lookup = vi.fn(async () => "client-1");
    const r = await resolveLoginTheme({ requestId: "", cookieAppKey: "demo", lookupClientId: lookup });
    expect(r).toEqual({ app: entry, theme: "zitadel", source: "cookie" });
    expect(lookup).not.toHaveBeenCalled();
  });
});

describe("createClientIdCache", () => {
  beforeEach(() => vi.useRealTimers());

  test("caches successes", async () => {
    const lookup = vi.fn(async () => "client-1");
    const cached = createClientIdCache(lookup);
    await resolveLoginTheme({
      requestId: "oidc_x",
      cookieAppKey: null,
      lookupClientId: (id, signal) => cached(id, undefined, signal),
    });
    await resolveLoginTheme({
      requestId: "oidc_x",
      cookieAppKey: null,
      lookupClientId: (id, signal) => cached(id, undefined, signal),
    });
    expect(lookup).toHaveBeenCalledTimes(1);
  });

  test("does not cache failures", async () => {
    const lookup = vi.fn().mockRejectedValueOnce(new Error("boom")).mockResolvedValue("client-1");
    const cached = createClientIdCache(lookup);
    const first = await resolveLoginTheme({
      requestId: "oidc_x",
      cookieAppKey: null,
      lookupClientId: (id, signal) => cached(id, undefined, signal),
    });
    const second = await resolveLoginTheme({
      requestId: "oidc_x",
      cookieAppKey: null,
      lookupClientId: (id, signal) => cached(id, undefined, signal),
    });
    expect(first.source).toBe("default");
    expect(second.source).toBe("app");
    expect(lookup).toHaveBeenCalledTimes(2);
  });

  test("does not cache undefined", async () => {
    const lookup = vi.fn().mockResolvedValueOnce(undefined).mockResolvedValue("client-1");
    const cached = createClientIdCache(lookup);
    const first = await resolveLoginTheme({
      requestId: "oidc_x",
      cookieAppKey: null,
      lookupClientId: (id, signal) => cached(id, undefined, signal),
    });
    const second = await resolveLoginTheme({
      requestId: "oidc_x",
      cookieAppKey: null,
      lookupClientId: (id, signal) => cached(id, undefined, signal),
    });
    expect(first.source).toBe("default");
    expect(second.source).toBe("app");
    expect(lookup).toHaveBeenCalledTimes(2);
  });

  test("expires entries after the ttl", async () => {
    vi.useFakeTimers();
    const lookup = vi.fn(async () => "client-1");
    const cached = createClientIdCache(lookup, { ttlMs: 1000 });
    await cached("a");
    vi.advanceTimersByTime(1001);
    await cached("a");
    expect(lookup).toHaveBeenCalledTimes(2);
  });

  test("evicts the oldest entry beyond max", async () => {
    const lookup = vi.fn(async () => "client-1");
    const cached = createClientIdCache(lookup, { max: 1 });
    await cached("a");
    await cached("b");
    await cached("a");
    expect(lookup).toHaveBeenCalledTimes(3);
  });
});
