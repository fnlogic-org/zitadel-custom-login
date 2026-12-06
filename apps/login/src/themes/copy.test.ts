import { describe, expect, test } from "vitest";
import { mergeMessages } from "@/lib/server/merge-messages";
import en from "../../locales/en.json";
import { appEntries, type AppEntry } from "./apps";
import type { Messages, Theme } from "./contract";
import { loadCopy, organisationTexts } from "./copy";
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
          expect(hasPath(en as Record<string, unknown>, path), `appEntries[${entry.key}].copy.${locale}: ${path}`).toBe(true);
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
      clientId: "client-1",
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

  test("falls back to en copy when locale is missing", async () => {
    const theme: Theme = {
      ...zitadelTheme,
      copy: {
        en: async () => ({
          default: { common: { title: "Theme EN" } },
        }),
      },
    };
    const app: AppEntry = {
      key: "demo",
      clientId: "client-1",
      theme: "zitadel",
      label: "Demo",
      copy: {
        en: { common: { back: "App EN Back" } },
      },
    };

    const copy = await loadCopy(theme, app, "fr");
    expect(copy).toEqual({
      common: {
        title: "Theme EN",
        back: "App EN Back",
      },
    });
  });

  test("hosted translations that only repeat the stock wording do not beat the highrank copy", async () => {
    const highrank = await loadTheme("highrank");
    const stock = en as Messages;
    // Zitadel returns the full default catalogue for an organisation that customised nothing.
    const hosted = structuredClone(stock) as Messages;
    expect((hosted.register as Messages).description).toBe("Create your Zitadel account.");

    const merged = mergeMessages(stock, await loadCopy(highrank, null, "en"), organisationTexts(hosted, stock)) as Messages;
    expect((merged.register as Messages).description).toBe("Create your HighRank account.");
    expect((merged.common as Messages).title).toBe("Login with HighRank");
    // key names such as idp.signInWithZitadel are fine; only the wording matters
    const values = JSON.stringify(merged).match(/:"[^"]*"/g) ?? [];
    expect(values.filter((v) => /zitadel/i.test(v))).toEqual([]);

    // what request.ts did before: hosted texts merged unfiltered, which brings the stock wording back
    const unfiltered = mergeMessages(stock, await loadCopy(highrank, null, "en"), hosted) as Messages;
    expect((unfiltered.register as Messages).description).toBe("Create your Zitadel account.");
  });

  test("an organisation's own text still wins over the theme copy", async () => {
    const highrank = await loadTheme("highrank");
    const stock = en as Messages;
    const hosted = structuredClone(stock) as Messages;
    (hosted.register as Messages).description = "Org register text";

    const merged = mergeMessages(stock, await loadCopy(highrank, null, "en"), organisationTexts(hosted, stock)) as Messages;
    expect((merged.register as Messages).description).toBe("Org register text");
    expect((merged.common as Messages).title).toBe("Login with HighRank");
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
      clientId: "client-1",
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
