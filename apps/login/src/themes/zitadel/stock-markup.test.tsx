import { DynamicTheme } from "@/components/dynamic-theme";
import { render } from "@testing-library/react";
import { beforeEach, describe, expect, test, vi } from "vitest";

const layout = vi.hoisted(() => ({ isSideBySide: false }));

vi.mock("next-themes", () => ({
  useTheme: () => ({ setTheme: vi.fn(), resolvedTheme: "light", theme: "light" }),
}));

vi.mock("@/lib/theme-hooks", () => ({
  useResponsiveLayout: () => ({ isSideBySide: layout.isSideBySide }),
}));

const branding = { lightTheme: { logoUrl: "https://x/logo.png" } } as any;

function cases() {
  return {
    "two children with branding": (
      <DynamicTheme branding={branding}>
        <h1>T</h1>
        <form>F</form>
      </DynamicTheme>
    ),
    "two children without branding": (
      <DynamicTheme>
        <h1>T</h1>
        <form>F</form>
      </DynamicTheme>
    ),
    "one child": (
      <DynamicTheme>
        <form>F</form>
      </DynamicTheme>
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
