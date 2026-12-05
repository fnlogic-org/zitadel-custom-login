import type { ScreenName } from "./contract";

export const FALLBACK_SCREEN: ScreenName = "loginname";

/** One entry per page under `src/app/(login)`, keyed by the route as the folders read. */
export const SCREEN_ROUTES: Record<string, ScreenName> = {
  "/accounts": "accounts",
  "/authenticator/set": "authenticator-set",
  "/device": "device",
  "/device/consent": "device-consent",
  "/idp": "idp",
  "/idp/ldap": "idp-ldap",
  "/idp/[provider]/account-not-found": "idp-account-not-found",
  "/idp/[provider]/complete-registration": "idp-complete-registration",
  "/idp/[provider]/failure": "idp-failure",
  "/idp/[provider]/linking-failed": "idp-linking-failed",
  "/idp/[provider]/process": "idp-process",
  "/idp/[provider]/registration-failed": "idp-registration-failed",
  "/loginname": "loginname",
  "/logout": "logout",
  "/logout/done": "logout-done",
  "/mfa": "mfa",
  "/mfa/set": "mfa-set",
  "/otp/[method]": "otp",
  "/otp/[method]/set": "otp-set",
  "/passkey": "passkey",
  "/passkey/set": "passkey-set",
  "/password": "password",
  "/password/change": "password-change",
  "/password/set": "password-set",
  "/register": "register",
  "/register/password": "register-password",
  "/signedin": "signedin",
  "/u2f": "u2f",
  "/u2f/set": "u2f-set",
  "/verify": "verify",
  "/verify/success": "verify-success",
};

const isParam = (segment: string) => segment.startsWith("[") && segment.endsWith("]");

/** Static segments matched, or -1 when the route does not match. */
function matchScore(route: string, pathname: string): number {
  const r = route.split("/");
  const p = pathname.split("/");
  if (r.length !== p.length) return -1;
  let score = 0;
  for (let i = 0; i < r.length; i++) {
    if (isParam(r[i])) {
      if (!/^[^/]+$/.test(p[i])) return -1;
    } else if (r[i] === p[i]) {
      score++;
    } else {
      return -1;
    }
  }
  return score;
}

/** `pathname` is without the base path. A bracketed segment matches one non-empty segment; static matches win. */
export function screenFromPathname(pathname: string): ScreenName | undefined {
  const normalized = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  let best: { screen: ScreenName; score: number } | undefined;
  for (const [route, screen] of Object.entries(SCREEN_ROUTES)) {
    const score = matchScore(route, normalized);
    if (score >= 0 && (!best || score > best.score)) best = { screen, score };
  }
  return best?.screen;
}
