import fs from "node:fs";
import path from "node:path";
import js from "@eslint/js";
import nextPlugin from "@next/eslint-plugin-next";
import tsPlugin from "@typescript-eslint/eslint-plugin";
import tsParser from "@typescript-eslint/parser";
import prettierConfig from "eslint-config-prettier/flat";
import importPlugin from "eslint-plugin-import";
import reactHooksPlugin from "eslint-plugin-react-hooks";
import globals from "globals";
import moduleBoundaries from "./checks/eslint-module-boundaries.mjs";

export default [
  {
    ignores: [
      "node_modules/**",
      ".next/**",
      "dockerized/**",
      "cypress/**",
      "acceptance/**",
      "integration/**",
      "vitest.config*.ts",
      "next-env.d.ts",
    ],
  },
  js.configs.recommended,
  nextPlugin.configs["core-web-vitals"],
  {
    files: ["**/*.{ts,tsx,jsx}"],
    plugins: {
      "react-hooks": reactHooksPlugin,
    },
    rules: {
      "react-hooks/rules-of-hooks": "error",
      "react-hooks/exhaustive-deps": "error",
    },
  },
  {
    files: ["**/*.{js,mjs,cjs}"],
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.node,
      },
    },
  },
  {
    files: ["**/*.{ts,tsx}"],
    plugins: {
      "@typescript-eslint": tsPlugin,
      import: importPlugin,
    },
    languageOptions: {
      parser: tsParser,
      ecmaVersion: "latest",
      sourceType: "module",
      parserOptions: {
        ecmaFeatures: { jsx: true },
        project: "./tsconfig.json",
      },
    },
    settings: {
      "import/resolver": {
        typescript: true,
      },
    },
    rules: {
      ...tsPlugin.configs.recommended.rules,
      ...importPlugin.configs.recommended.rules,
      "no-unused-vars": "off",
      "@typescript-eslint/no-unused-vars": [
        "error",
        {
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
        },
      ],
      "no-undef": "off",
      "@typescript-eslint/no-explicit-any": "off",
      "@typescript-eslint/ban-ts-comment": "off",
      "@next/next/no-img-element": "off",
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "next/image",
              message:
                "Use of next/image is forbidden. Use regular <img> elements instead.",
            },
          ],
        },
      ],
    },
  },
  // Server Actions live in src/lib/actions, server-only code in src/lib/server
  {
    files: ["src/**/*.{ts,tsx}"],
    plugins: {
      login: moduleBoundaries,
    },
    rules: {
      "login/module-boundaries": "error",
    },
  },
  // Server components and server actions: must use logger, not console.*
  {
    files: [
      "src/lib/server/**/*.ts",
      "src/lib/actions/**/*.ts",
      "src/app/**/route.ts",
      "src/proxy.ts",
    ],
    rules: {
      "no-console": "warn",
    },
  },
  // instrumentation.ts uses console.log during OTEL initialization (before logger is available)
  {
    files: ["src/instrumentation.ts"],
    rules: {
      "no-console": "off",
    },
  },
  // Client components: logger import is forbidden (enforced by server-only at build time)
  {
    files: ["src/components/**/*.tsx"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: [
            {
              name: "next/image",
              message:
                "Use of next/image is forbidden. Use regular <img> elements instead.",
            },
            {
              name: "@/lib/server/logger",
              message:
                "Cannot import logger in client components. Use console.* instead. The logger uses 'server-only' and will fail at build time.",
            },
          ],
        },
      ],
    },
  },
  // Test files: allow console.*
  {
    files: [
      "**/*.test.ts",
      "**/*.test.tsx",
      "**/*.spec.ts",
      "**/*.spec.tsx",
      "**/tests/**/*",
    ],
    rules: {
      "no-console": "off",
    },
  },
  // Theme lint zones: themes cannot import sign-in logic or other themes; outside code reaches themes only via registry.ts
  (() => {
    const themesDir = path.resolve(import.meta.dirname, "src/themes");
    const themeNames = fs
      .readdirSync(themesDir, { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && !entry.name.startsWith("__"))
      .map((entry) => entry.name);
    const actionComponents = [
      "./src/components/change-password-form.tsx",
      "./src/components/choose-second-factor-to-setup.tsx",
      "./src/components/consent.tsx",
      "./src/components/device-code-form.tsx",
      "./src/components/idp-process-handler.tsx",
      "./src/components/language-switcher.tsx",
      "./src/components/ldap-username-password-form.tsx",
      "./src/components/login-otp.tsx",
      "./src/components/login-passkey.tsx",
      "./src/components/otp-add-form.tsx",
      "./src/components/password-form.tsx",
      "./src/components/register-form-idp-incomplete.tsx",
      "./src/components/register-form.tsx",
      "./src/components/register-passkey.tsx",
      "./src/components/register-u2f.tsx",
      "./src/components/session-clear-item.tsx",
      "./src/components/session-item.tsx",
      "./src/components/sessions-clear-list.tsx",
      "./src/components/set-password-form.tsx",
      "./src/components/set-register-password-form.tsx",
      "./src/components/sign-in-with-idp.tsx",
      "./src/components/totp-register.tsx",
      "./src/components/username-form.tsx",
      "./src/components/verify-form.tsx",
    ];
    const srcEntries = fs
      .readdirSync(path.resolve(import.meta.dirname, "src"), { withFileTypes: true })
      .filter((entry) => entry.name !== "themes")
      .map((entry) => `./src/${entry.name}`);

    return {
      files: ["src/**/*.{ts,tsx}"],
      ignores: ["**/*.test.{ts,tsx}"],
      rules: {
        "import/no-restricted-paths": [
          "error",
          {
            zones: [
              {
                target: "./src/themes/*/**",
                from: [
                  "./src/app",
                  "./src/lib/server",
                  "./src/lib/actions",
                  "./src/i18n",
                  "./src/proxy.ts",
                  ...actionComponents,
                ],
              },
              ...themeNames.map((name) => ({
                target: `./src/themes/${name}`,
                from: "./src/themes",
                except: [`./${name}`, "./contract.ts"],
              })),
              ...themeNames.map((name) => ({
                target: `./src/themes/!(${name})/**`,
                from: `./src/themes/${name}`,
              })),
              ...themeNames.map((name) => ({
                target: srcEntries,
                from: `./src/themes/${name}`,
              })),
            ],
          },
        ],
      },
    };
  })(),
  prettierConfig,
];
