import { cleanup, render, screen } from "@testing-library/react";
import { IdentityProviderType, type IdentityProvider } from "@zitadel/proto/zitadel/settings/v2/login_settings_pb";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, describe, expect, test, vi } from "vitest";
import { SignInWithIdp } from "./sign-in-with-idp";

vi.mock("@/lib/actions/idp", () => ({
  redirectToIdp: vi.fn(async () => ({})),
}));

afterEach(cleanup);

const google = { id: "google-1", name: "Google", type: IdentityProviderType.GOOGLE } as unknown as IdentityProvider;
const github = { id: "github-1", name: "My GitHub", type: IdentityProviderType.GITHUB } as unknown as IdentityProvider;
const generic = { id: "saml-1", name: "Custom SAML", type: IdentityProviderType.SAML } as unknown as IdentityProvider;

function renderIdp(
  providers: IdentityProvider[],
  labelsFromCopy?: boolean,
  signInWithGoogle = "Sign in with Google",
  signInWithGithub = "Sign in with GitHub",
) {
  return render(
    <NextIntlClientProvider
      locale="en"
      messages={{ idp: { signInWithGoogle, signInWithGithub, orSignInWith: "or sign in with" } }}
    >
      <SignInWithIdp identityProviders={providers} labelsFromCopy={labelsFromCopy} />
    </NextIntlClientProvider>,
  );
}

describe("SignInWithIdp labels", () => {
  test("stock behaviour: shows the IdP name from ZITADEL when set", () => {
    renderIdp([google]);

    expect(screen.getByText("Google")).toBeInTheDocument();
    expect(screen.queryByText("Sign in with Google")).toBeNull();
  });

  test("with labelsFromCopy: shows the copy text instead of the IdP name", () => {
    renderIdp([google], true, "Continue with Google");

    expect(screen.getByText("Continue with Google")).toBeInTheDocument();
    expect(screen.queryByText("Google")).toBeNull();
  });

  test("with labelsFromCopy: a named non-Google branded provider keeps its configured name", () => {
    renderIdp([github], true, "Sign in with Google", "Continue with GitHub");

    expect(screen.getByText("My GitHub")).toBeInTheDocument();
    expect(screen.queryByText("Continue with GitHub")).toBeNull();
  });

  test("with labelsFromCopy: generic providers without a copy key keep their configured name", () => {
    renderIdp([generic], true);

    expect(screen.getByText("Custom SAML")).toBeInTheDocument();
  });
});
