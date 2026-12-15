import { mergeMessages } from "@/lib/server/merge-messages";
import { describe, expect, test } from "vitest";
import en from "../../locales/en.json";
import fr from "../../locales/fr.json";
import { appEntries, type AppEntry } from "./apps";
import type { Messages, Theme } from "./contract";
import { composeMessages, loadCopy } from "./copy";
import { loadTheme, themes, type ThemeName } from "./registry";
import { theme as zitadelTheme } from "./zitadel/theme";

function leafPaths(obj: Messages, prefix = ""): string[] {
  const paths: string[] = [];
  for (const [key, value] of Object.entries(obj)) {
    const next = prefix ? `${prefix}.${key}` : key;
    if (value !== null && typeof value === "object" && !Array.isArray(value)) {
      paths.push(...leafPaths(value as Messages, next));
    } else {
      paths.push(next);
    }
  }
  return paths;
}

function hasPath(root: Record<string, unknown>, path: string): boolean {
  let current: unknown = root;
  for (const segment of path.split(".")) {
    if (current === null || typeof current !== "object" || !Object.hasOwn(current, segment)) {
      return false;
    }
    current = (current as Record<string, unknown>)[segment];
  }
  return typeof current === "string";
}

describe("copy overrides", () => {
  test("every leaf key path in registered theme copy files and appEntries[].copy exists in locales/en.json", async () => {
    for (const name of Object.keys(themes) as ThemeName[]) {
      const theme = await loadTheme(name);
      if (!theme.copy) continue;
      for (const [locale, loader] of Object.entries(theme.copy)) {
        if (!loader) continue;
        const messages = (await loader()).default;
        for (const path of leafPaths(messages)) {
          expect(hasPath(en as Record<string, unknown>, path), `${name}.copy.${locale}: ${path}`).toBe(true);
        }
      }
    }

    for (const entry of appEntries) {
      if (!entry.copy) continue;
      for (const [locale, messages] of Object.entries(entry.copy)) {
        if (!messages) continue;
        for (const path of leafPaths(messages)) {
          expect(hasPath(en as Record<string, unknown>, path), `appEntries[${entry.key}].copy.${locale}: ${path}`).toBe(
            true,
          );
        }
      }
    }
  });

  test("an app's copy wins over its theme's copy", async () => {
    const theme: Theme = {
      ...zitadelTheme,
      copy: {
        en: async () => ({
          default: {
            loginname: {
              title: "Theme title",
              description: "Theme description",
            },
          },
        }),
      },
    };
    const app: AppEntry = {
      key: "demo",
      registration: false,
      siteUrl: "https://example.com",
      theme: "zitadel",
      label: "Demo",
      copy: {
        en: {
          loginname: {
            title: "App title",
          },
        },
      },
    };

    const copy = await loadCopy(theme, app, "en");
    expect(copy).toEqual({
      loginname: {
        title: "App title",
        description: "Theme description",
      },
    });
  });

  test("theme and app copy never fall back into another locale", async () => {
    const theme: Theme = {
      ...zitadelTheme,
      copy: {
        en: async () => ({ default: { common: { title: "Theme EN" } } }),
      },
    };
    const app: AppEntry = {
      key: "demo",
      registration: false,
      siteUrl: "https://example.com",
      theme: "zitadel",
      label: "Demo",
      copy: { en: { common: { back: "App EN Back" } } },
    };

    expect(await loadCopy(theme, app, "fr")).toEqual({});
  });

  test("a French highrank page stays fully French", async () => {
    const highrank = await loadTheme("highrank");
    const stock = mergeMessages(en, fr) as Messages;

    const merged = await composeMessages(stock, undefined, highrank, null, "fr", undefined, undefined);
    expect(merged).toEqual(stock);
    expect((merged.register as Messages).description).toBe("Créez votre compte Zitadel.");
    expect(JSON.stringify(merged)).not.toContain("HighRank");
  });

  test("highrank copy replaces the stock wording on its own locale", async () => {
    const highrank = await loadTheme("highrank");
    const merged = await composeMessages(en as Messages, undefined, highrank, null, "en", {}, {});
    expect((merged.register as Messages).description).toBe(
      "Create your account. We will email you a code to confirm the address.",
    );
    expect((merged.common as Messages).title).toBe("Login with HighRank");
    expect((merged.common as Messages).useDifferentAccount).toBe("Use a different account");
    expect((merged.loginname as Messages).title).toBe("Sign in");
    expect((merged.loginname as Messages).description).toBe("");
    expect((merged.loginname as Messages).register).toBe("Create an account");
    expect(((merged.loginname as Messages).labels as Messages).loginname).toBe("Email");
    expect((merged.idp as Messages).orSignInWith).toBe("or");
    expect(((merged.password as Messages).verify as Messages).submit).toBe("Sign in");
    expect((merged.register as Messages).submit).toBe("Create account");
  });

  test("an admin text wins over the theme copy, also when it equals the stock wording", async () => {
    const highrank = await loadTheme("highrank");
    const stock = en as Messages;
    const merged = await composeMessages(
      stock,
      undefined,
      highrank,
      null,
      "en",
      { register: { description: "Create your Zitadel account." } },
      { common: { title: "Org title" } },
    );
    expect((merged.register as Messages).description).toBe("Create your Zitadel account.");
    expect((merged.common as Messages).title).toBe("Org title");
  });

  test("the organisation's texts win over the instance's texts", async () => {
    const highrank = await loadTheme("highrank");
    const merged = await composeMessages(
      en as Messages,
      undefined,
      highrank,
      null,
      "en",
      { common: { title: "Instance title" }, loginname: { title: "Instance login" } },
      { common: { title: "Org title" } },
    );
    expect((merged.common as Messages).title).toBe("Org title");
    expect((merged.loginname as Messages).title).toBe("Instance login");
  });

  test("hosted keys that would change a prototype are ignored", async () => {
    const highrank = await loadTheme("highrank");
    const hosted = JSON.parse(
      '{"__proto__":{"polluted":"yes"},"constructor":{"prototype":{"polluted":"yes"}},"register":{"__proto__":{"description":"x"},"title":"Org register"}}',
    );
    const merged = await composeMessages(en as Messages, hosted, highrank, null, "en", hosted, hosted);

    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
    expect(Object.getPrototypeOf(merged)).toBe(Object.prototype);
    expect((merged.register as Messages).title).toBe("Org register");
    // the sibling keys survive instead of the merge replacing the catalogue
    expect((merged.register as Messages).description).toBe(
      "Create your account. We will email you a code to confirm the address.",
    );
    expect((merged.loginname as Messages).title).toBe("Sign in");
  });
  test("without theme or app copy the stock theme keeps a hosted system default that differs from the bundled catalogue", async () => {
    const stock = en as Messages;
    // what Zitadel returns with inheritance: the server's own wording for a system text
    const inherited = { error: { sessionExpired: "Server wording for an expired session" } };

    const merged = await composeMessages(stock, inherited, zitadelTheme, null, "en", undefined, undefined);
    expect(merged).toEqual(mergeMessages(stock, inherited));
    expect((merged.error as Messages).sessionExpired).toBe("Server wording for an expired session");
  });

  test("on a themed request theme copy beats the inherited hosted default, and an admin text equal to stock beats theme copy", async () => {
    const highrank = await loadTheme("highrank");
    const stock = en as Messages;
    const inherited = structuredClone(stock) as Messages;

    const themed = await composeMessages(stock, inherited, highrank, null, "en", {}, {});
    expect((themed.register as Messages).description).toBe(
      "Create your account. We will email you a code to confirm the address.",
    );

    const admin = await composeMessages(
      stock,
      inherited,
      highrank,
      null,
      "en",
      { register: { description: "Create your Zitadel account." } },
      {},
    );
    expect((admin.register as Messages).description).toBe("Create your Zitadel account.");
  });

  test.each([
    ["the instance-own lookup", undefined, {}],
    ["the organisation-own lookup", { loginname: { title: "Instance title" } }, undefined],
  ])("a failed %s yields exactly stock plus inherited, with no theme or app copy", async (_name, instance, org) => {
    const highrank = await loadTheme("highrank");
    const app: AppEntry = {
      key: "demo",
      registration: false,
      siteUrl: "https://example.com",
      theme: "highrank",
      label: "Demo",
      copy: { en: { loginname: { title: "App title" } } },
    };
    const stock = en as Messages;
    const inherited = {
      loginname: { title: "Inherited admin title" },
      register: { description: "Admin register text" },
    };

    const merged = await composeMessages(stock, inherited, highrank, app, "en", instance, org);
    expect(merged).toEqual(mergeMessages(stock, inherited));
    expect((merged.loginname as Messages).title).toBe("Inherited admin title");
    expect((merged.register as Messages).description).toBe("Admin register text");
  });

  test("the stock path ignores the own-text layers", async () => {
    const stock = en as Messages;
    const inherited = { error: { sessionExpired: "Server wording" } };

    const merged = await composeMessages(
      stock,
      inherited,
      zitadelTheme,
      null,
      "en",
      { error: { sessionExpired: "Instance own" } },
      { error: { sessionExpired: "Org own" } },
    );
    expect(merged).toEqual(mergeMessages(stock, inherited));
  });
  test("organisation texts win over theme and app copy for the same key", async () => {
    const theme: Theme = {
      ...zitadelTheme,
      copy: {
        en: async () => ({
          default: {
            loginname: {
              title: "Theme title",
              description: "Theme description",
            },
          },
        }),
      },
    };
    const app: AppEntry = {
      key: "demo",
      registration: false,
      siteUrl: "https://example.com",
      theme: "zitadel",
      label: "Demo",
      copy: {
        en: {
          loginname: {
            title: "App title",
          },
        },
      },
    };
    const customMessages = {
      loginname: {
        title: "Org title",
      },
    };

    const merged = mergeMessages(
      { loginname: { title: "Fallback", description: "Fallback desc", submit: "Continue" } },
      { loginname: { title: "Locale" } },
      await loadCopy(theme, app, "en"),
      customMessages,
    ) as Messages;

    expect(merged).toEqual({
      loginname: {
        title: "Org title",
        description: "Theme description",
        submit: "Continue",
      },
    });
  });
});
