import { createContext } from "react";
import type { ThemeId } from "../types";
import type { ThemeDefinition } from "../themes/themeConfig";

export interface ThemeContextValue {
  theme: ThemeId;
  themeConfig: ThemeDefinition;
  resolvedTheme: "light" | "dark";
  setTheme: (theme: ThemeId) => void;
}

export const ThemeContext = createContext<ThemeContextValue | null>(null);
