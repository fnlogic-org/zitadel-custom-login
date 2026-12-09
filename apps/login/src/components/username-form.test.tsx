import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, test, vi } from "vitest";
import { UsernameForm } from "./username-form";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

vi.mock("next-intl", () => ({
  useTranslations: () => (key: string) => key,
}));

vi.mock("@/lib/actions/loginname", () => ({
  sendLoginname: vi.fn(),
}));

describe("UsernameForm", () => {
  afterEach(cleanup);

  test("should autofocus the loginName input on mount", () => {
    const { getByTestId } = render(
      <UsernameForm loginName="" requestId={undefined} loginSettings={undefined} submit={false} allowRegister={false} />,
    );
    expect(getByTestId("username-text-input")).toHaveFocus();
  });

  const follows = (a: HTMLElement, b: HTMLElement) =>
    (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;

  test("keeps the stock order by default: registration inside the form, IdP block after it", () => {
    const { getByTestId } = render(
      <UsernameForm loginName="" requestId={undefined} loginSettings={undefined} submit={false} allowRegister={true}>
        <div data-testid="idp-block" />
      </UsernameForm>,
    );

    const input = getByTestId("username-text-input");
    const register = getByTestId("register-button");
    const submit = getByTestId("submit-button");
    const idp = getByTestId("idp-block");

    expect(follows(input, register)).toBe(true);
    expect(follows(register, submit)).toBe(true);
    expect(follows(submit, idp)).toBe(true);
    expect(getByTestId("back-button")).toBeInTheDocument();
  });

  test("places registration after the IdP block in DOM order when placeRegistrationAfterIdp is set", () => {
    const { getByTestId } = render(
      <UsernameForm
        loginName=""
        requestId={undefined}
        loginSettings={undefined}
        submit={false}
        allowRegister={true}
        placeRegistrationAfterIdp={true}
      >
        <div data-testid="idp-block" />
      </UsernameForm>,
    );

    const input = getByTestId("username-text-input");
    const submit = getByTestId("submit-button");
    const idp = getByTestId("idp-block");
    const register = getByTestId("register-button");

    expect(follows(input, submit)).toBe(true);
    expect(follows(submit, idp)).toBe(true);
    expect(follows(idp, register)).toBe(true);
  });
});
