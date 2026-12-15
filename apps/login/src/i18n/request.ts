import { LANGS, LANGUAGE_COOKIE_NAME, LANGUAGE_HEADER_NAME } from "@/lib/i18n";
import { mergeMessages } from "@/lib/server/merge-messages";
import { getServiceConfig } from "@/lib/server/service-url";
import { getAllowedLanguages, getHostedLoginTranslation } from "@/lib/server/zitadel";
import type { Messages } from "@/themes/contract";
import { composeMessages, hasCopy } from "@/themes/copy";
import { getRequestTheme } from "@/themes/request";
import { JsonObject } from "@zitadel/client";
import { getRequestConfig } from "next-intl/server";
import { cookies, headers } from "next/headers";

export default getRequestConfig(async () => {
  const fallback = "en";
  const cookiesList = await cookies();

  const _headers = await headers();
  const { serviceConfig } = getServiceConfig(_headers);

  let allowedLanguages = LANGS.map((l) => l.code);
  let defaultLanguage = fallback;

  try {
    const settings = await getAllowedLanguages({ serviceConfig });
    if (settings.allowedLanguages?.length) {
      const localLanguageCodes = LANGS.map((l) => l.code);
      allowedLanguages = settings.allowedLanguages.filter((l) => localLanguageCodes.includes(l));
    }
    if (settings.defaultLanguage) {
      defaultLanguage = settings.defaultLanguage;
    }
  } catch (e) {
    console.warn("Failed to load global settings", e);
  }

  let locale: string = defaultLanguage;

  const languageHeader = await (await headers()).get(LANGUAGE_HEADER_NAME);
  if (languageHeader) {
    // splits "en-US,en;q=0.9" to ["en", "US"] or ["en"]
    const headerLocale = languageHeader.split(",")[0].split("-")[0];
    if (allowedLanguages.includes(headerLocale)) {
      locale = headerLocale;
    }
  }

  const languageCookie = cookiesList?.get(LANGUAGE_COOKIE_NAME);
  if (languageCookie && languageCookie.value) {
    if (allowedLanguages.includes(languageCookie.value)) {
      locale = languageCookie.value;
    } else {
      // If the cookie tells a language that is other than the supported ones, fall back to the default.
      locale = defaultLanguage;
    }
  }

  const i18nOrganization = _headers.get("x-zitadel-i18n-organization") || ""; // You may need to set this header in middleware

  // Upstream's call: the full hosted catalogue with inheritance, including Zitadel's system defaults.
  // It goes under theme copy, as before.
  let inheritedTexts: JsonObject | undefined;
  try {
    inheritedTexts = await getHostedLoginTranslation({
      serviceConfig,
      locale,
      organization: i18nOrganization,
    });
  } catch (error) {
    console.warn("Error fetching custom translations:", error);
  }

  // Only the texts an admin set at that level (ignore_inheritance). They go above the theme copy, so
  // an admin text wins even when it equals the stock wording. A failure here keeps the inherited texts.
  const fetchOwnTexts = async (organization?: string): Promise<JsonObject | undefined> => {
    try {
      return await getHostedLoginTranslation({ serviceConfig, locale, organization, ignoreInheritance: true });
    } catch (error) {
      console.warn("Error fetching custom translations:", error);
      return undefined;
    }
  };
  const { theme, app } = await getRequestTheme();
  // Without theme or app copy the result is upstream's, so the own-text layers are not needed.
  let instanceTexts: JsonObject | undefined;
  let organisationTexts: JsonObject | undefined;
  if (hasCopy(theme, app, locale)) {
    instanceTexts = await fetchOwnTexts();
    organisationTexts = i18nOrganization ? await fetchOwnTexts(i18nOrganization) : {};
  }

  // Load locale messages, fall back to default language messages if locale not found
  let localeMessages;
  try {
    localeMessages = (await import(`../../locales/${locale}.json`)).default;
  } catch {
    try {
      localeMessages = (await import(`../../locales/${defaultLanguage}.json`)).default;
    } catch {
      localeMessages = (await import(`../../locales/${fallback}.json`)).default;
    }
  }

  const fallbackMessages = (await import(`../../locales/${fallback}.json`)).default;
  const stockMessages = mergeMessages(fallbackMessages, localeMessages);

  return {
    locale,
    messages: (await composeMessages(
      stockMessages as Messages,
      inheritedTexts,
      theme,
      app,
      locale,
      instanceTexts,
      organisationTexts,
    )) as Record<string, string>,
  };
});
