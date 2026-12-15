import { Children, type ComponentType, type ReactNode } from "react";
import type { ScreenSlots } from "./contract";

export function ThemedScreen({
  Layout,
  children,
  logo,
}: {
  Layout: ComponentType<ScreenSlots>;
  children: ReactNode;
  logo: ReactNode | null;
}) {
  const childArray = Children.toArray(children);
  const hasIntro = childArray.length === 2;
  return <Layout intro={hasIntro ? childArray[0] : null} form={hasIntro ? childArray[1] : (childArray[0] ?? null)} logo={logo} />;
}
