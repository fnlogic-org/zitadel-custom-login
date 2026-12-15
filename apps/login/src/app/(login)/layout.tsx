import "@/styles/globals.scss";

import { LanguageProvider } from "@/components/language-provider";
import { LanguageSwitcher } from "@/components/language-switcher";
import { Skeleton } from "@/components/skeleton";
import { ThemeProvider } from "@/components/theme-provider";
import ThemeSwitch from "@/components/theme-switch";
import { LANGS, getLanguage } from "@/lib/i18n";
import { getServiceConfig } from "@/lib/server/service-url";
import { getAllowedLanguages } from "@/lib/server/zitadel";
import type { FrameApp } from "@/themes/contract";
import { getRequestTheme } from "@/themes/request";
import { ThemeTokens } from "@/themes/tokens";
import * as Tooltip from "@radix-ui/react-tooltip";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Lato } from "next/font/google";
import { headers } from "next/headers";
import React, { Suspense } from "react";

const lato = Lato({
  weight: ["400", "700", "900"],
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("common");
  return { title: t("title") };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const _headers = await headers();
  const { serviceConfig } = getServiceConfig(_headers);
  const { name, theme, app } = await getRequestTheme();
  const frameApp: FrameApp | null = app ? { key: app.key, label: app.label, siteUrl: app.siteUrl } : null;

  let languages = LANGS;
  try {
    const settings = await getAllowedLanguages({ serviceConfig });
    if (settings.allowedLanguages?.length) {
      languages = settings.allowedLanguages
        .filter((code) => LANGS.find((l) => l.code === code))
        .map((code) => getLanguage(code));
    }
  } catch (e) {
    console.error("Failed to load supported languages", e);
  }

  return (
    <html className={`${lato.className}`} suppressHydrationWarning>
      <head />
      <body>
        <ThemeProvider forcedTheme={theme.colorScheme}>
          <Tooltip.Provider>
            {theme.stylesheet && (
              <link
                rel="stylesheet"
                href={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/${theme.stylesheet}`}
                precedence="default"
              />
            )}
            <div data-login-theme={name}>
              <ThemeTokens tokens={app?.tokens} />
              <Suspense
                fallback={
                  <theme.Frame languageSwitcher={null} colorModeSwitch={<ThemeSwitch />} app={frameApp}>
                    <div className="relative mx-auto w-full max-w-[440px]">
                      <Skeleton>
                        <div className="h-40"></div>
                      </Skeleton>
                    </div>
                  </theme.Frame>
                }
              >
                <LanguageProvider>
                  <theme.Frame
                    languageSwitcher={<LanguageSwitcher languages={languages} />}
                    colorModeSwitch={<ThemeSwitch />}
                    app={frameApp}
                  >
                    {children}
                  </theme.Frame>
                </LanguageProvider>
              </Suspense>
            </div>
          </Tooltip.Provider>
        </ThemeProvider>
      </body>
    </html>
  );
}
