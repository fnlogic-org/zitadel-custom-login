import { Logo } from "@/components/logo";
import { ThemeWrapper } from "@/components/theme-wrapper";
import { render } from "@testing-library/react";
import type { ReactNode } from "react";
import { ThemedScreen } from "../themed-screen";
import { ZitadelScreen } from "./screen";
import { beforeEach, describe, expect, test, vi } from "vitest";

const layout = vi.hoisted(() => ({ isSideBySide: false }));

vi.mock("next-themes", () => ({
  useTheme: () => ({ setTheme: vi.fn(), resolvedTheme: "light", theme: "light" }),
}));

vi.mock("@/lib/theme-hooks", () => ({
  useResponsiveLayout: () => ({ isSideBySide: layout.isSideBySide }),
}));

const branding = { lightTheme: { logoUrl: "https://x/logo.png" } } as any;

// Same tree the DynamicTheme seam renders.
function Themed({ branding, children }: { branding?: any; children: ReactNode }) {
  const logo = branding ? (
    <Logo lightSrc={branding.lightTheme?.logoUrl} darkSrc={branding.darkTheme?.logoUrl} height={150} width={150} />
  ) : null;
  return (
    <ThemeWrapper branding={branding}>
      <ThemedScreen Layout={ZitadelScreen} logo={logo}>
        {children}
      </ThemedScreen>
    </ThemeWrapper>
  );
}

function cases() {
  return {
    "two children with branding": (
      <Themed branding={branding}>
        <h1>T</h1>
        <form>F</form>
      </Themed>
    ),
    "two children without branding": (
      <Themed>
        <h1>T</h1>
        <form>F</form>
      </Themed>
    ),
    "one child": (
      <Themed>
        <form>F</form>
      </Themed>
    ),
  };
}

describe.each([
  ["stacked", false],
  ["side by side", true],
])("stock screen markup (%s)", (_name, isSideBySide) => {
  beforeEach(() => {
    layout.isSideBySide = isSideBySide;
  });

  for (const [label, element] of Object.entries(cases())) {
    test(label, () => {
      const { container } = render(element);
      expect(container.innerHTML).toMatchSnapshot();
    });
  }
});
