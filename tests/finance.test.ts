import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  computeBudgetsWithProgress,
  computeCategoryBreakdown,
  computeDailyTrends,
  computeDashboardSummary,
  computeMonthlyTrends,
  computeWeeklyTrends,
  fromCents,
  isDuplicateTransaction,
  subtractAmounts,
  sumAmounts,
  toCents,
  validateMonetaryAmount,
} from "../src/utils/finance.ts";
import { getMonthStartsInRange } from "../src/utils/date.ts";
import { buildTransactionsCsv } from "../src/services/exportService.ts";
import type { Budget, Category, Expense, Income, SavingsGoal } from "../src/types/index.ts";

const sampleCategories: Category[] = [
  { id: "c-food", name: "Food & Dining", icon: "Utensils", color: "#10b981", type: "expense", isDefault: true },
  { id: "c-rent", name: "Housing", icon: "Home", color: "#2563eb", type: "expense", isDefault: true },
  { id: "c-sal", name: "Salary", icon: "Briefcase", color: "#16a34a", type: "income", isDefault: true },
];

describe("Financial arithmetic & validation", () => {
  it("avoids floating-point precision drift using integer-cent math", () => {
    assert.equal(sumAmounts([0.1, 0.2]), 0.3);
    assert.equal(sumAmounts([19.99, 0.01, 100.55]), 120.55);
    assert.equal(subtractAmounts(100.1, 0.2), 99.9);
    assert.equal(fromCents(toCents(1234.56)), 1234.56);
  });

  it("validates monetary amounts safely", () => {
    assert.doesNotThrow(() => validateMonetaryAmount(0.01));
    assert.doesNotThrow(() => validateMonetaryAmount(50000));
    assert.throws(() => validateMonetaryAmount(0));
    assert.throws(() => validateMonetaryAmount(-10));
    assert.throws(() => validateMonetaryAmount(Number.NaN));
    assert.throws(() => validateMonetaryAmount(12.345));
  });
});

describe("Budgets, dashboard summary & analytics calculations", () => {
  const expenses: Expense[] = [
    {
      id: "e1",
      userId: "u1",
      categoryId: "c-food",
      amount: 850.5,
      description: "Groceries",
      paymentMethod: "UPI",
      date: "2026-12-03",
      notes: "",
      createdAt: "2026-12-03T10:00:00Z",
      updatedAt: "2026-12-03T10:00:00Z",
    },
    {
      id: "e2",
      userId: "u1",
      categoryId: "c-food",
      amount: 200,
      description: "Dinner",
      paymentMethod: "Card",
      date: "2026-12-05",
      notes: "",
      createdAt: "2026-12-05T10:00:00Z",
      updatedAt: "2026-12-05T10:00:00Z",
    },
    {
      id: "e3",
      userId: "u1",
      categoryId: "c-food",
      amount: 900,
      description: "Previous month groceries",
      paymentMethod: "UPI",
      date: "2026-11-30",
      notes: "",
      createdAt: "2026-11-30T10:00:00Z",
      updatedAt: "2026-11-30T10:00:00Z",
    },
  ];

  const income: Income[] = [
    {
      id: "i1",
      userId: "u1",
      categoryId: "c-sal",
      amount: 5000,
      description: "Dec Salary",
      date: "2026-12-01",
      notes: "",
      createdAt: "2026-12-01T10:00:00Z",
      updatedAt: "2026-12-01T10:00:00Z",
    },
    {
      id: "i2",
      userId: "u1",
      categoryId: "c-sal",
      amount: 4000,
      description: "Nov Salary",
      date: "2026-11-01",
      notes: "",
      createdAt: "2026-11-01T10:00:00Z",
      updatedAt: "2026-11-01T10:00:00Z",
    },
  ];

  const budgets: Budget[] = [
    {
      id: "b1",
      userId: "u1",
      categoryId: "c-food",
      amount: 1000,
      month: "2026-12-01",
      createdAt: "2026-12-01T00:00:00Z",
      updatedAt: "2026-12-01T00:00:00Z",
    },
    {
      id: "b2",
      userId: "u1",
      categoryId: "c-rent",
      amount: 2000,
      month: "2026-12-01",
      createdAt: "2026-12-01T00:00:00Z",
      updatedAt: "2026-12-01T00:00:00Z",
    },
  ];

  const goals: SavingsGoal[] = [
    {
      id: "g1",
      userId: "u1",
      name: "Emergency",
      targetAmount: 10000,
      currentAmount: 4000,
      targetDate: "2027-06-01",
      color: "#2563eb",
      icon: "Target",
      status: "active",
      createdAt: "2026-12-01T00:00:00Z",
      updatedAt: "2026-12-01T00:00:00Z",
    },
  ];

  it("isolates budget spent calculation strictly by month and category", () => {
    const progress = computeBudgetsWithProgress(budgets, expenses, sampleCategories, 80);
    const food = progress.find((b) => b.id === "b1")!;
    const rent = progress.find((b) => b.id === "b2")!;

    assert.equal(food.spent, 1050.5); // Excludes 900 from 2026-11-30
    assert.equal(food.remaining, 0);
    assert.equal(food.overAmount, 50.5);
    assert.equal(food.percentage, 105.1);
    assert.equal(food.status, "over_budget");

    assert.equal(rent.spent, 0);
    assert.equal(rent.remaining, 2000);
    assert.equal(rent.status, "on_track");
  });

  it("computes accurate dashboard totals and handles zero income safely", () => {
    const summary = computeDashboardSummary(
      expenses,
      income,
      budgets,
      goals,
      sampleCategories,
      "2026-12-01"
    );
    assert.equal(summary.totalIncome, 9000);
    assert.equal(summary.totalExpenses, 1950.5);
    assert.equal(summary.totalBalance, 7049.5);
    assert.equal(summary.monthlyIncome, 5000);
    assert.equal(summary.monthlyExpenses, 1050.5);
    assert.equal(summary.monthlySavings, 3949.5);
    assert.equal(summary.savingsRate, 79);
    assert.equal(summary.totalBudgeted, 3000);
    assert.equal(summary.totalBudgetSpent, 1050.5);
    assert.equal(summary.availableBudget, 1949.5);
    assert.equal(summary.incomeChangePct, 25);

    const zeroSummary = computeDashboardSummary([], [], [], [], sampleCategories, "2026-12-01");
    assert.equal(zeroSummary.savingsRate, 0);
    assert.equal(zeroSummary.incomeChangePct, null);
  });

  it("computes category breakdown and monthly trends", () => {
    const decExpenses = expenses.filter((e) => e.date.startsWith("2026-12"));
    const breakdown = computeCategoryBreakdown(decExpenses, sampleCategories);
    assert.equal(breakdown.length, 1);
    assert.equal(breakdown[0].amount, 1050.5);
    assert.equal(breakdown[0].percentage, 100);

    const trends = computeMonthlyTrends(expenses, income, ["2026-11-01", "2026-12-01"]);
    assert.equal(trends[0].income, 4000);
    assert.equal(trends[0].expenses, 900);
    assert.equal(trends[0].savings, 3100);
    assert.equal(trends[1].income, 5000);
    assert.equal(trends[1].expenses, 1050.5);
  });

  it("detects duplicate rapid transaction submissions", () => {
    const now = Date.parse("2026-12-07T12:00:10Z");
    const existing = [
      {
        categoryId: "c-food",
        amount: 250,
        date: "2026-12-07",
        description: "Coffee",
        createdAt: "2026-12-07T12:00:00Z",
      },
    ];
    assert.equal(
      isDuplicateTransaction(
        existing,
        { categoryId: "c-food", amount: 250, date: "2026-12-07", description: " coffee " },
        15_000,
        now
      ),
      true
    );
    assert.equal(
      isDuplicateTransaction(
        existing,
        { categoryId: "c-food", amount: 260, date: "2026-12-07", description: "coffee" },
        15_000,
        now
      ),
      false
    );
  });

  it("escapes CSV formula-injection characters", () => {
    const csv = buildTransactionsCsv(
      [
        {
          id: "e1",
          userId: "u1",
          categoryId: "c-food",
          amount: 100,
          description: "=SUM(A1:A2)",
          paymentMethod: "UPI",
          date: "2026-12-07",
          notes: "+note",
          createdAt: "2026-12-07T00:00:00Z",
          updatedAt: "2026-12-07T00:00:00Z",
        },
      ],
      [],
      sampleCategories
    );
    assert.match(csv, /'=SUM\(A1:A2\)/);
    assert.match(csv, /'\+note/);
  });

  it("computes month starts across custom date ranges safely", () => {
    assert.deepEqual(getMonthStartsInRange("2026-10-15", "2026-12-07"), [
      "2026-10-01",
      "2026-11-01",
      "2026-12-01",
    ]);
    assert.deepEqual(getMonthStartsInRange("2026-12-01", "2026-12-31"), ["2026-12-01"]);
    assert.deepEqual(getMonthStartsInRange("2026-12-10", "2026-10-01"), []);
  });

  it("computes daily and weekly trends accurately", () => {
    const daily = computeDailyTrends(expenses, income, "2026-12-01", "2026-12-05");
    assert.equal(daily.length, 5);
    assert.equal(daily[0].income, 5000);
    assert.equal(daily[2].expenses, 850.5);
    assert.equal(daily[4].expenses, 200);

    const weekly = computeWeeklyTrends(expenses, income, "2026-12-01", "2026-12-14");
    assert.equal(weekly.length, 2);
    assert.equal(weekly[0].income, 5000);
    assert.equal(weekly[0].expenses, 1050.5);
    assert.equal(weekly[0].savings, 3949.5);
  });
});
