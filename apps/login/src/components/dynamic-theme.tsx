import { Logo } from "@/components/logo";
import { getRequestTheme } from "@/themes/request";
import { ThemedScreen } from "@/themes/themed-screen";
import { BrandingSettings } from "@zitadel/proto/zitadel/settings/v2/branding_settings_pb";
import { ReactNode } from "react";
import { ThemeWrapper } from "./theme-wrapper";

/**
 * Picks the request's theme and screen layout and hands it the page's children.
 *
 * - Two children: the first is the intro (title, description), the second the form.
 * - One child: the form, without an intro.
 */
export async function DynamicTheme({ branding, children }: { children: ReactNode; branding?: BrandingSettings }) {
  const { theme, screen } = await getRequestTheme();

  const logo = branding ? (
    <Logo
      lightSrc={branding.lightTheme?.logoUrl}
      darkSrc={branding.darkTheme?.logoUrl}
      height={150}
      width={150}
    />
  ) : null;

  return (
    <ThemeWrapper branding={branding}>
      <ThemedScreen Layout={theme.screens[screen]} logo={logo}>
        {children}
      </ThemedScreen>
    </ThemeWrapper>
  );
}
