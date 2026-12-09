import type { ComponentType, ReactNode } from "react";

export const SCREEN_NAMES = [
  "accounts",
  "authenticator-set",
  "device",
  "device-consent",
  "idp",
  "idp-ldap",
  "idp-account-not-found",
  "idp-complete-registration",
  "idp-failure",
  "idp-linking-failed",
  "idp-process",
  "idp-registration-failed",
  "loginname",
  "logout",
  "logout-done",
  "mfa",
  "mfa-set",
  "otp",
  "otp-set",
  "passkey",
  "passkey-set",
  "password",
  "password-change",
  "password-set",
  "register",
  "register-password",
  "signedin",
  "u2f",
  "u2f-set",
  "verify",
  "verify-success",
] as const;

export type ScreenName = (typeof SCREEN_NAMES)[number];

export interface ScreenSlots {
  intro: ReactNode | null;
  form: ReactNode;
  logo: ReactNode | null;
}

export interface FrameApp {
  key: string;
  label: string;
  siteUrl?: string;
}

export interface FrameProps {
  children: ReactNode;
  languageSwitcher: ReactNode;
  colorModeSwitch: ReactNode;
  app: FrameApp | null;
}

export type Messages = { [key: string]: string | Messages };

export interface Theme {
  Frame: ComponentType<FrameProps>;
  screens: Record<ScreenName, ComponentType<ScreenSlots>>;
  /** Path under `public/`, e.g. `themes/highrank/theme.css`. */
  stylesheet?: string;
  copy?: Partial<Record<string, () => Promise<{ default: Messages }>>>;
  /** Colour scheme forced through the theme provider (the saved preference is left untouched). */
  colorScheme?: "light" | "dark";
  /** Render the loginname screen's registration action after the IdP block (DOM order) instead of inside the form. */
  placeRegistrationAfterIdp?: boolean;
  /** Label only the Google IdP button from the `idp.signInWithGoogle` copy key instead of the IdP name configured in ZITADEL; every other provider keeps its configured name. */
  idpLabelsFromCopy?: boolean;
}
