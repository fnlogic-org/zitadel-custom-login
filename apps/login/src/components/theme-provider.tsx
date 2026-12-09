"use client";
import { ThemeProvider as ThemeP } from "next-themes";
import { ReactNode } from "react";

export function ThemeProvider({ children, forcedTheme }: { children: ReactNode; forcedTheme?: "light" | "dark" }) {
  return (
    <ThemeP attribute="class" defaultTheme="system" storageKey="cp-theme" value={{ dark: "dark" }} forcedTheme={forcedTheme}>
      {children}
    </ThemeP>
  );
}
