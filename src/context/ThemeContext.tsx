import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import type { ThemeId } from "../types";
import { DEFAULT_THEME, normalizeThemeId, THEME_CONFIG } from "../themes/themeConfig";
import { ThemeContext } from "./themeContextValue";

const THEME_STORAGE_KEY = "expense_tracker_theme";

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeId>(() => {
    if (typeof window === "undefined") return DEFAULT_THEME;
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    return normalizeThemeId(saved);
  });

  const themeConfig = THEME_CONFIG[theme];
  const resolvedTheme: "light" | "dark" = themeConfig.isDark ? "dark" : "light";

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-theme", theme);
    if (resolvedTheme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [theme, resolvedTheme]);

  const setTheme = useCallback((next: ThemeId) => {
    const normalized = normalizeThemeId(next);
    setThemeState(normalized);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(THEME_STORAGE_KEY, normalized);
    }
  }, []);

  const value = useMemo(
    () => ({
      theme,
      themeConfig,
      resolvedTheme,
      setTheme,
    }),
    [theme, themeConfig, resolvedTheme, setTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
