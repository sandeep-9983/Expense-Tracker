import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { Currency } from "../types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const CURRENCY_LOCALES: Record<Currency, string> = {
  INR: "en-IN",
  USD: "en-US",
  EUR: "en-IE",
};

const CURRENCY_SYMBOLS: Record<Currency, string> = {
  INR: "₹",
  USD: "$",
  EUR: "€",
};

export function getCurrencySymbol(currency: Currency = "INR"): string {
  return CURRENCY_SYMBOLS[currency] ?? "₹";
}

export function formatCurrency(amount: number, currency: Currency = "INR"): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  const locale = CURRENCY_LOCALES[currency] ?? "en-IN";
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(safeAmount);
}

export function formatCompactCurrency(amount: number, currency: Currency = "INR"): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  const symbol = getCurrencySymbol(currency);
  const abs = Math.abs(safeAmount);
  const sign = safeAmount < 0 ? "-" : "";

  if (abs >= 1_000_000) {
    return `${sign}${symbol}${(abs / 1_000_000).toFixed(1)}M`;
  }
  if (abs >= 1_000) {
    return `${sign}${symbol}${(abs / 1_000).toFixed(0)}k`;
  }
  return `${sign}${symbol}${abs.toFixed(0)}`;
}

export function formatNumber(amount: number, currency: Currency = "INR"): string {
  const locale = CURRENCY_LOCALES[currency] ?? "en-IN";
  return new Intl.NumberFormat(locale).format(Number.isFinite(amount) ? amount : 0);
}
