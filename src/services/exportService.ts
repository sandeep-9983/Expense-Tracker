import type { Category, Expense, Income } from "../types";
import { getRepository } from "./index.ts";

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? "");
  // Prevent CSV formula injection when opened in Excel/Sheets
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function buildTransactionsCsv(
  expenses: Expense[],
  income: Income[],
  categories: Category[]
): string {
  const catMap = new Map(categories.map((c) => [c.id, c.name]));
  const header = ["Type", "Date", "Category", "Description", "Payment Method", "Amount", "Notes"];

  const rows: Array<Array<string | number>> = [
    ...expenses.map((e) => [
      "Expense",
      e.date,
      catMap.get(e.categoryId) ?? "Other",
      e.description,
      e.paymentMethod,
      -e.amount,
      e.notes,
    ]),
    ...income.map((i) => [
      "Income",
      i.date,
      catMap.get(i.categoryId) ?? "Other Income",
      i.description,
      "-",
      i.amount,
      i.notes,
    ]),
  ].sort((a, b) => String(b[1]).localeCompare(String(a[1])));

  return [header, ...rows].map((row) => row.map(escapeCsvCell).join(",")).join("\n");
}

function triggerDownload(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export const exportService = {
  downloadTransactionsCsv(expenses: Expense[], income: Income[], categories: Category[]): void {
    const csv = buildTransactionsCsv(expenses, income, categories);
    const stamp = new Date().toISOString().slice(0, 10);
    triggerDownload(`expense-tracker-transactions-${stamp}.csv`, csv, "text/csv;charset=utf-8");
  },

  async downloadFullJsonBackup(userId: string): Promise<void> {
    const payload = await getRepository().exportAllData(userId);
    const stamp = new Date().toISOString().slice(0, 10);
    triggerDownload(
      `expense-tracker-backup-${stamp}.json`,
      JSON.stringify(payload, null, 2),
      "application/json;charset=utf-8"
    );
  },
};
