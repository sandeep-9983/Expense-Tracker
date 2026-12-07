import { useContext } from "react";
import { AuthContext } from "../context/authContextValue";
import { FinanceContext } from "../context/financeContextValue";
import { ThemeContext } from "../context/themeContextValue";
import { formatCompactCurrency, formatCurrency } from "../lib/utils";

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

export function useFinance() {
  const ctx = useContext(FinanceContext);
  if (!ctx) throw new Error("useFinance must be used within FinanceProvider");
  return ctx;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}

export function useCurrency() {
  const { session } = useAuth();
  const currency = session?.settings.currency ?? "INR";
  return {
    currency,
    format: (amount: number) => formatCurrency(amount, currency),
    formatCompact: (amount: number) => formatCompactCurrency(amount, currency),
  };
}
