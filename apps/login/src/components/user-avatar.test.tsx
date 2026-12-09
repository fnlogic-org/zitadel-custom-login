import { cleanup, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, describe, expect, test } from "vitest";
import { UserAvatar } from "./user-avatar";

afterEach(cleanup);

describe("UserAvatar", () => {
  test("labels the account-switch link with common.useDifferentAccount and keeps its href", () => {
    render(
      <NextIntlClientProvider locale="en" messages={{ common: { useDifferentAccount: "Use a different account" } }}>
        <UserAvatar loginName="user@example.com" displayName="User" showDropdown searchParams={{ requestId: "r1" }} />
      </NextIntlClientProvider>,
    );

    const link = screen.getByRole("link", { name: "Use a different account" });
    expect(link).toHaveAttribute("href", "/accounts?requestId=r1");
    expect(screen.getByText("user@example.com")).toBeInTheDocument();
  });
});
