import type { ScreenName } from "./contract";

export const FALLBACK_SCREEN: ScreenName = "loginname";

// "*" matches exactly one segment ([provider], [method]).
const SCREEN_PATTERNS: [pattern: string, screen: ScreenName][] = [
  ["/accounts", "accounts"],
  ["/authenticator/set", "authenticator-set"],
  ["/device", "device"],
  ["/device/consent", "device-consent"],
  ["/idp", "idp"],
  ["/idp/ldap", "idp-ldap"],
  ["/idp/*/account-not-found", "idp-account-not-found"],
  ["/idp/*/complete-registration", "idp-complete-registration"],
  ["/idp/*/failure", "idp-failure"],
  ["/idp/*/linking-failed", "idp-linking-failed"],
  ["/idp/*/process", "idp-process"],
  ["/idp/*/registration-failed", "idp-registration-failed"],
  ["/loginname", "loginname"],
  ["/logout", "logout"],
  ["/logout/done", "logout-done"],
  ["/mfa", "mfa"],
  ["/mfa/set", "mfa-set"],
  ["/otp/*", "otp"],
  ["/otp/*/set", "otp-set"],
  ["/passkey", "passkey"],
  ["/passkey/set", "passkey-set"],
  ["/password", "password"],
  ["/password/change", "password-change"],
  ["/password/set", "password-set"],
  ["/register", "register"],
  ["/register/password", "register-password"],
  ["/signedin", "signedin"],
  ["/u2f", "u2f"],
  ["/u2f/set", "u2f-set"],
  ["/verify", "verify"],
  ["/verify/success", "verify-success"],
];

function matches(pattern: string, pathname: string): boolean {
  const p = pattern.split("/");
  const s = pathname.split("/");
  return p.length === s.length && p.every((seg, i) => seg === "*" || seg === s[i]);
}

/** `pathname` is without the base path. */
export function screenFromPathname(pathname: string): ScreenName | undefined {
  const normalized = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  return SCREEN_PATTERNS.find(([pattern]) => matches(pattern, normalized))?.[1];
}
