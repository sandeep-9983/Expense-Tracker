import type {
  Budget,
  BudgetAlert,
  BudgetStatus,
  BudgetWithProgress,
  Category,
  CategoryBreakdown,
  DashboardSummary,
  Expense,
  Income,
  MonthlyTrend,
  SavingsGoal,
  UnifiedTransaction,
} from "../types";
import {
  formatMonthLabel,
  getCurrentMonthStart,
  getOffsetMonthStart,
  toYearMonth,
} from "./date.ts";

/**
 * Converts a monetary amount into integer minor units (cents/paise) to avoid
 * IEEE 754 floating-point precision drift across aggregations.
 */
export function toCents(amount: number): number {
  if (!Number.isFinite(amount)) return 0;
  return Math.round(amount * 100);
}

export function fromCents(cents: number): number {
  return Math.round(cents) / 100;
}

export function sumAmounts(amounts: number[]): number {
  const totalCents = amounts.reduce((acc, value) => acc + toCents(value), 0);
  return fromCents(totalCents);
}

export function subtractAmounts(a: number, b: number): number {
  return fromCents(toCents(a) - toCents(b));
}

export function roundToOneDecimal(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.round(value * 10) / 10;
}

export function validateMonetaryAmount(amount: number, label = "Amount"): void {
  if (!Number.isFinite(amount) || Number.isNaN(amount)) {
    throw new Error(`${label} must be a valid number.`);
  }
  if (amount <= 0) {
    throw new Error(`${label} must be greater than zero.`);
  }
  if (amount > 999_999_999.99) {
    throw new Error(`${label} exceeds the maximum allowed limit.`);
  }
  if (Math.abs(amount * 100 - Math.round(amount * 100)) > 1e-6) {
    throw new Error(`${label} can have at most 2 decimal places.`);
  }
}

export function calculatePercentageChange(current: number, previous: number): number | null {
  const prevCents = toCents(previous);
  if (prevCents === 0) return null;
  const currCents = toCents(current);
  return roundToOneDecimal(((currCents - prevCents) / prevCents) * 100);
}

export function getBudgetStatus(percentage: number, threshold = 80): BudgetStatus {
  if (percentage > 100) return "over_budget";
  if (percentage >= threshold) return "near_limit";
  return "on_track";
}

export function computeBudgetsWithProgress(
  budgets: Budget[],
  expenses: Expense[],
  categories: Category[],
  alertThreshold = 80
): BudgetWithProgress[] {
  const categoryMap = new Map(categories.map((c) => [c.id, c]));

  return budgets.map((budget) => {
    const budgetYm = toYearMonth(budget.month);
    const matchingExpenses = expenses.filter(
      (e) => e.categoryId === budget.categoryId && toYearMonth(e.date) === budgetYm
    );
    const spentCents = matchingExpenses.reduce((acc, e) => acc + toCents(e.amount), 0);
    const limitCents = toCents(budget.amount);
    const diffCents = limitCents - spentCents;

    const spent = fromCents(spentCents);
    const remaining = diffCents > 0 ? fromCents(diffCents) : 0;
    const overAmount = diffCents < 0 ? fromCents(Math.abs(diffCents)) : 0;
    const percentage = limitCents > 0 ? roundToOneDecimal((spentCents / limitCents) * 100) : 0;

    return {
      ...budget,
      category: categoryMap.get(budget.categoryId),
      spent,
      remaining,
      overAmount,
      percentage,
      status: getBudgetStatus(percentage, alertThreshold),
    };
  });
}

export function computeDashboardSummary(
  expenses: Expense[],
  income: Income[],
  budgets: Budget[],
  goals: SavingsGoal[],
  categories: Category[],
  monthStart: string = getCurrentMonthStart(),
  alertThreshold = 80
): DashboardSummary {
  const targetYm = toYearMonth(monthStart);
  const prevYm = toYearMonth(getOffsetMonthStart(monthStart, -1));

  const totalIncome = sumAmounts(income.map((i) => i.amount));
  const totalExpenses = sumAmounts(expenses.map((e) => e.amount));
  const totalBalance = subtractAmounts(totalIncome, totalExpenses);

  const monthlyIncome = sumAmounts(
    income.filter((i) => toYearMonth(i.date) === targetYm).map((i) => i.amount)
  );
  const monthlyExpenses = sumAmounts(
    expenses.filter((e) => toYearMonth(e.date) === targetYm).map((e) => e.amount)
  );
  const monthlySavings = subtractAmounts(monthlyIncome, monthlyExpenses);
  const savingsRate =
    toCents(monthlyIncome) > 0
      ? roundToOneDecimal((toCents(monthlySavings) / toCents(monthlyIncome)) * 100)
      : 0;

  const prevIncome = sumAmounts(
    income.filter((i) => toYearMonth(i.date) === prevYm).map((i) => i.amount)
  );
  const prevExpenses = sumAmounts(
    expenses.filter((e) => toYearMonth(e.date) === prevYm).map((e) => e.amount)
  );

  const monthlyBudgets = computeBudgetsWithProgress(
    budgets.filter((b) => toYearMonth(b.month) === targetYm),
    expenses,
    categories,
    alertThreshold
  );
  const totalBudgeted = sumAmounts(monthlyBudgets.map((b) => b.amount));
  const totalBudgetSpent = sumAmounts(monthlyBudgets.map((b) => b.spent));
  const availableBudget = Math.max(0, subtractAmounts(totalBudgeted, totalBudgetSpent));

  const totalSavedInGoals = sumAmounts(goals.map((g) => g.currentAmount));
  const totalSavingsTarget = sumAmounts(goals.map((g) => g.targetAmount));

  return {
    totalBalance,
    totalIncome,
    totalExpenses,
    monthlyIncome,
    monthlyExpenses,
    monthlySavings,
    savingsRate,
    totalBudgeted,
    totalBudgetSpent,
    availableBudget,
    totalSavedInGoals,
    totalSavingsTarget,
    incomeChangePct: calculatePercentageChange(monthlyIncome, prevIncome),
    expenseChangePct: calculatePercentageChange(monthlyExpenses, prevExpenses),
  };
}

export function computeCategoryBreakdown(
  expenses: Expense[],
  categories: Category[]
): CategoryBreakdown[] {
  const categoryMap = new Map(categories.map((c) => [c.id, c]));
  const totalCents = expenses.reduce((acc, e) => acc + toCents(e.amount), 0);

  const grouped = new Map<string, { cents: number; count: number }>();
  for (const exp of expenses) {
    const existing = grouped.get(exp.categoryId) ?? { cents: 0, count: 0 };
    existing.cents += toCents(exp.amount);
    existing.count += 1;
    grouped.set(exp.categoryId, existing);
  }

  return Array.from(grouped.entries())
    .map(([categoryId, stats]) => {
      const cat = categoryMap.get(categoryId);
      return {
        categoryId,
        category: cat?.name ?? "Uncategorized",
        color: cat?.color ?? "#64748b",
        amount: fromCents(stats.cents),
        percentage: totalCents > 0 ? roundToOneDecimal((stats.cents / totalCents) * 100) : 0,
        count: stats.count,
      };
    })
    .sort((a, b) => b.amount - a.amount);
}

export function computeMonthlyTrends(
  expenses: Expense[],
  income: Income[],
  monthStarts: string[]
): MonthlyTrend[] {
  return monthStarts.map((monthStart) => {
    const ym = toYearMonth(monthStart);
    const inc = sumAmounts(income.filter((i) => toYearMonth(i.date) === ym).map((i) => i.amount));
    const exp = sumAmounts(expenses.filter((e) => toYearMonth(e.date) === ym).map((e) => e.amount));
    return {
      monthKey: ym,
      month: formatMonthLabel(monthStart, true),
      income: inc,
      expenses: exp,
      savings: subtractAmounts(inc, exp),
    };
  });
}

export function computeDailyTrends(
  expenses: Expense[],
  income: Income[],
  fromDate: string,
  toDate: string,
  maxDays = 31
): MonthlyTrend[] {
  if (!fromDate || !toDate || fromDate > toDate) return [];
  const start = new Date(`${fromDate}T00:00:00`);
  const end = new Date(`${toDate}T00:00:00`);
  const totalDays = Math.floor((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
  const effectiveStart =
    totalDays > maxDays
      ? new Date(end.getTime() - (maxDays - 1) * 1000 * 60 * 60 * 24)
      : start;

  const points: MonthlyTrend[] = [];
  const cursor = new Date(effectiveStart);
  while (cursor <= end && points.length < maxDays) {
    const y = cursor.getFullYear();
    const m = String(cursor.getMonth() + 1).padStart(2, "0");
    const d = String(cursor.getDate()).padStart(2, "0");
    const iso = `${y}-${m}-${d}`;
    const inc = sumAmounts(income.filter((i) => i.date === iso).map((i) => i.amount));
    const exp = sumAmounts(expenses.filter((e) => e.date === iso).map((e) => e.amount));
    points.push({
      monthKey: iso,
      month: `${d}/${m}`,
      income: inc,
      expenses: exp,
      savings: subtractAmounts(inc, exp),
    });
    cursor.setDate(cursor.getDate() + 1);
  }
  return points;
}

export function computeWeeklyTrends(
  expenses: Expense[],
  income: Income[],
  fromDate: string,
  toDate: string,
  maxWeeks = 12
): MonthlyTrend[] {
  if (!fromDate || !toDate || fromDate > toDate) return [];
  const start = new Date(`${fromDate}T00:00:00`);
  const end = new Date(`${toDate}T00:00:00`);

  const buckets: MonthlyTrend[] = [];
  let cursor = new Date(start);
  while (cursor <= end) {
    const weekEnd = new Date(cursor);
    weekEnd.setDate(weekEnd.getDate() + 6);
    const boundedEnd = weekEnd > end ? end : weekEnd;

    const toIso = (dt: Date) =>
      `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;

    const wStart = toIso(cursor);
    const wEnd = toIso(boundedEnd);
    const inc = sumAmounts(
      income.filter((i) => i.date >= wStart && i.date <= wEnd).map((i) => i.amount)
    );
    const exp = sumAmounts(
      expenses.filter((e) => e.date >= wStart && e.date <= wEnd).map((e) => e.amount)
    );
    buckets.push({
      monthKey: wStart,
      month: `${wStart.slice(8, 10)}/${wStart.slice(5, 7)}`,
      income: inc,
      expenses: exp,
      savings: subtractAmounts(inc, exp),
    });

    cursor = new Date(boundedEnd);
    cursor.setDate(cursor.getDate() + 1);
  }
  return buckets.slice(-maxWeeks);
}

export function computeUnifiedTransactions(
  expenses: Expense[],
  income: Income[],
  categories: Category[]
): UnifiedTransaction[] {
  const catMap = new Map(categories.map((c) => [c.id, c]));

  const expTxns: UnifiedTransaction[] = expenses.map((e) => {
    const cat = catMap.get(e.categoryId);
    return {
      id: `exp-${e.id}`,
      type: "expense",
      amount: e.amount,
      categoryId: e.categoryId,
      categoryName: cat?.name ?? "Other",
      categoryColor: cat?.color ?? "#64748b",
      description: e.description,
      paymentMethod: e.paymentMethod,
      date: e.date,
      notes: e.notes,
    };
  });

  const incTxns: UnifiedTransaction[] = income.map((i) => {
    const cat = catMap.get(i.categoryId);
    return {
      id: `inc-${i.id}`,
      type: "income",
      amount: i.amount,
      categoryId: i.categoryId,
      categoryName: cat?.name ?? "Other Income",
      categoryColor: cat?.color ?? "#16a34a",
      description: i.description,
      date: i.date,
      notes: i.notes,
    };
  });

  return [...expTxns, ...incTxns].sort((a, b) => b.date.localeCompare(a.date));
}

export function computeBudgetAlerts(budgetsWithProgress: BudgetWithProgress[]): BudgetAlert[] {
  return budgetsWithProgress
    .filter((b) => b.status !== "on_track")
    .map((b) => ({
      budgetId: b.id,
      categoryName: b.category?.name ?? "Category",
      percentage: b.percentage,
      status: b.status,
      spent: b.spent,
      limit: b.amount,
    }))
    .sort((a, b) => b.percentage - a.percentage);
}

/**
 * Detects duplicate submissions created within `windowMs` with identical
 * category, amount, date, and normalized description.
 */
export function isDuplicateTransaction(
  existing: Array<{ categoryId: string; amount: number; date: string; description: string; createdAt: string }>,
  candidate: { categoryId: string; amount: number; date: string; description: string },
  windowMs = 15_000,
  nowMs: number = Date.now()
): boolean {
  const normalizedDesc = candidate.description.trim().toLowerCase();
  const candidateCents = toCents(candidate.amount);

  return existing.some((item) => {
    if (item.categoryId !== candidate.categoryId) return false;
    if (toCents(item.amount) !== candidateCents) return false;
    if (item.date !== candidate.date) return false;
    if (item.description.trim().toLowerCase() !== normalizedDesc) return false;
    const createdMs = new Date(item.createdAt).getTime();
    return Number.isFinite(createdMs) && Math.abs(nowMs - createdMs) <= windowMs;
  });
}
