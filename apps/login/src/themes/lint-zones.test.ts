import { ESLint } from "eslint";
import fs from "node:fs";
import path from "node:path";
import { describe, expect, test } from "vitest";

const APP_ROOT = path.resolve(__dirname, "../..");
const HIGHRANK_FILE = path.join(APP_ROOT, "src/themes/highrank/theme.tsx");
const OUTSIDE_FILE = path.join(APP_ROOT, "src/app/page.tsx");

const eslint = new ESLint({
  cwd: APP_ROOT,
  overrideConfig: [{ files: ["**/*.{ts,tsx}"], languageOptions: { parserOptions: { project: null } } }],
});

function restrictedPathErrors(results: ESLint.LintResult[]) {
  return results.flatMap((r) => r.messages).filter((m) => m.ruleId === "import/no-restricted-paths");
}

function walkTsxFiles(dir: string): string[] {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walkTsxFiles(full));
    } else if (entry.isFile() && entry.name.endsWith(".tsx") && !entry.name.endsWith(".test.tsx")) {
      files.push(full);
    }
  }
  return files;
}

describe("lint zones", () => {
  test("forbids theme from importing server session", async () => {
    const results = await eslint.lintText(
      'import { getSession } from "@/lib/server/session";\nexport const x = getSession;\n',
      { filePath: HIGHRANK_FILE },
    );
    expect(restrictedPathErrors(results).length).toBeGreaterThan(0);
  }, 15_000);

  test("forbids theme from importing another theme", async () => {
    const results = await eslint.lintText(
      'import { theme } from "../zitadel/theme";\nexport const x = theme;\n',
      { filePath: HIGHRANK_FILE },
    );
    expect(restrictedPathErrors(results).length).toBeGreaterThan(0);
  }, 15_000);

  test("allows theme to import contract types", async () => {
    const results = await eslint.lintText(
      'import type { ScreenSlots } from "@/themes/contract";\nexport type S = ScreenSlots;\n',
      { filePath: HIGHRANK_FILE },
    );
    expect(restrictedPathErrors(results)).toEqual([]);
  }, 15_000);

  test("forbids outside code from importing a theme folder directly", async () => {
    const results = await eslint.lintText(
      'import { theme } from "@/themes/zitadel/theme";\nexport const x = theme;\n',
      { filePath: OUTSIDE_FILE },
    );
    expect(restrictedPathErrors(results).length).toBeGreaterThan(0);
  }, 15_000);

  test("allows outside code to import themes through registry", async () => {
    const results = await eslint.lintText(
      'import { loadTheme } from "@/themes/registry";\nexport const x = loadTheme;\n',
      { filePath: OUTSIDE_FILE },
    );
    expect(restrictedPathErrors(results)).toEqual([]);
  }, 15_000);

  test("explicit component list matches all src/components/**/*.tsx files importing @/lib/actions", async () => {
    const componentsDir = path.join(APP_ROOT, "src/components");
    const expected = walkTsxFiles(componentsDir)
      .filter((file) => fs.readFileSync(file, "utf8").includes("@/lib/actions"))
      .map((file) => "./" + path.relative(APP_ROOT, file).replaceAll("\\", "/"))
      .sort();

    const config = await eslint.calculateConfigForFile(path.join(APP_ROOT, "src/themes/zitadel/theme.tsx"));
    const rule = config.rules?.["import/no-restricted-paths"];
    const options = Array.isArray(rule) ? (rule[1] as { zones?: Array<{ from?: string | string[] }> }) : undefined;
    const configured = (options?.zones ?? [])
      .flatMap((z) => (Array.isArray(z.from) ? z.from : z.from ? [z.from] : []))
      .filter((p) => p.startsWith("./src/components/"));

    expect([...new Set(configured)].sort()).toEqual(expected);
  });
});
