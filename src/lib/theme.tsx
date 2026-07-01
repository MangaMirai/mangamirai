"use client";

import React from "react";
import { ThemeProvider as NextThemesProvider, useTheme as useNextTheme } from "next-themes";

/**
 * Thin wrapper around next-themes, configured for class-based dark mode.
 * Default is always paper-white light unless the user has explicitly
 * toggled dark mode before (persisted to localStorage by next-themes).
 */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="light"
      enableSystem={false}
      storageKey="mm-theme"
      disableTransitionOnChange
    >
      {children}
    </NextThemesProvider>
  );
}

/** `theme` is undefined until mounted on the client — callers reading it
 * for icon/label rendering should guard with their own mounted state to
 * avoid a hydration mismatch. */
export function useTheme() {
  const { theme, setTheme } = useNextTheme();
  const toggle = () => setTheme(theme === "dark" ? "light" : "dark");
  return { theme: theme as "light" | "dark" | undefined, toggle };
}
