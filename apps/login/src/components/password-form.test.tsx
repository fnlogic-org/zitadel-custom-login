import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, test, vi } from "vitest";
import { IdentityProviderType, type IdentityProvider } from "@zitadel/proto/zitadel/settings/v2/login_settings_pb";
import { PasswordForm } from "./password-form";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

vi.mock("next-intl", () => ({
  useTranslations: () => (key: string) => key,
}));

vi.mock("@/lib/actions/password", () => ({
  sendPassword: vi.fn(),
  resetPassword: vi.fn(),
}));

vi.mock("@/lib/actions/idp", () => ({
  redirectToIdp: vi.fn(async () => ({})),
}));

describe("PasswordForm", () => {
  afterEach(cleanup);

  test("should autofocus the password input on mount", () => {
    const { getByTestId } = render(<PasswordForm loginSettings={undefined} loginName="test@example.com" />);
    expect(getByTestId("password-text-input")).toHaveFocus();
  });

  test("should show the linked provider beside the password when the account has one", () => {
    const google = { id: "google-1", name: "Google", type: IdentityProviderType.GOOGLE } as unknown as IdentityProvider;

    render(
      <PasswordForm
        loginSettings={{ allowExternalIdp: true } as any}
        loginName="user@example.com"
        identityProviders={[google]}
      />,
    );

    expect(screen.getByTestId("password-text-input")).toBeInTheDocument();
    expect(screen.getByText("Google")).toBeInTheDocument();
  });
});
