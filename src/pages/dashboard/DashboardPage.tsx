import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Badge } from "../../components/ui/Badge";
import { StatCard } from "../../components/ui/StatCard";
import { EmptyState } from "../../components/ui/EmptyState";
import { ProgressBar } from "../../components/ui/ProgressBar";
import { Skeleton } from "../../components/ui/Skeleton";
import { CategoryIcon } from "../../components/ui/CategoryIcon";
import { FinancialStatusCard } from "../../components/theme/ThemeScenery";
import { IncomeExpenseChart } from "../../components/charts/IncomeExpenseChart";
import { CategoryDonutChart } from "../../components/charts/CategoryDonutChart";
import { SpendingTrendChart } from "../../components/charts/SpendingTrendChart";
import { ExpenseFormDialog } from "../../components/forms/ExpenseFormDialog";
import { IncomeFormDialog } from "../../components/forms/IncomeFormDialog";
import { useAuth, useCurrency, useFinance } from "../../hooks/useAppHooks";
import { toast } from "../../components/ui/toastStore";
import {
  formatDisplayDate,
  formatMonthLabel,
  getCurrentMonthStart,
  getRecentMonthStarts,
  toYearMonth,
} from "../../utils/date";
import {
  computeCategoryBreakdown,
  computeMonthlyTrends,
  computeUnifiedTransactions,
} from "../../utils/finance";
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  Target,
  PiggyBank,
  Plus,
  ChevronRight,
  Receipt,
  CalendarDays,
} from "lucide-react";
import { cn } from "../../lib/utils";
import type { CreateExpenseInput, CreateIncomeInput } from "../../types";

export function DashboardPage() {
  const { session } = useAuth();
  const { format } = useCurrency();
  const {
    categories,
    expenseCategories,
    incomeCategories,
    expenses,
    income,
    budgetsWithProgress,
    budgetAlerts,
    savingsGoals,
    summary,
    isLoading,
    createExpense,
    createIncome,
  } = useFinance();

  const [expenseModalOpen, setExpenseModalOpen] = useState(false);
  const [incomeModalOpen, setIncomeModalOpen] = useState(false);

  const currentMonthStart = getCurrentMonthStart();
  const currentMonthYm = toYearMonth(currentMonthStart);

  const [todayFormatted] = useState(() =>
    new Intl.DateTimeFormat("en-US", {
      weekday: "long",
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(new Date())
  );

  const categoryMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c])),
    [categories]
  );

  const recentMonthStarts = useMemo(
    () => getRecentMonthStarts(6, currentMonthStart),
    [currentMonthStart]
  );

  const monthlyTrends = useMemo(
    () => computeMonthlyTrends(expenses, income, recentMonthStarts),
    [expenses, income, recentMonthStarts]
  );

  const currentMonthExpenses = useMemo(
    () => expenses.filter((e) => toYearMonth(e.date) === currentMonthYm),
    [expenses, currentMonthYm]
  );

  const categoryBreakdown = useMemo(
    () => computeCategoryBreakdown(currentMonthExpenses, categories),
    [currentMonthExpenses, categories]
  );

  const recentTransactions = useMemo(
    () => computeUnifiedTransactions(expenses, income, categories).slice(0, 6),
    [expenses, income, categories]
  );

  const currentMonthBudgets = useMemo(
    () => budgetsWithProgress.filter((b) => toYearMonth(b.month) === currentMonthYm),
    [budgetsWithProgress, currentMonthYm]
  );

  const handleAddExpense = async (data: CreateExpenseInput) => {
    await createExpense(data);
    toast.success("Expense recorded", "Dashboard and budgets updated.");
  };

  const handleAddIncome = async (data: CreateIncomeInput) => {
    await createIncome(data);
    toast.success("Income recorded", "Balance and analytics updated.");
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <Skeleton className="h-14 w-64" />
          <Skeleton className="h-10 w-56" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
          {[1, 2, 3, 4, 5].map((n) => (
            <Skeleton key={n} className="h-36" />
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-3">
          <Skeleton className="h-80 lg:col-span-2" />
          <Skeleton className="h-80" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Banner + Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-[26px] font-bold text-text font-heading">
            Welcome back, {session?.user.fullName?.split(" ")[0] || "there"}
          </h2>
          <p className="text-sm text-muted mt-1 flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="h-3.5 w-3.5 text-primary-ink" aria-hidden="true" />
              {todayFormatted}
            </span>
            <span>·</span>
            <span>Overview for {formatMonthLabel(currentMonthStart)}</span>
          </p>
        </div>
        <div className="flex items-center gap-2.5 flex-wrap">
          <Button type="button" variant="secondary" onClick={() => setIncomeModalOpen(true)}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add Income
          </Button>
          <Button type="button" variant="primary" onClick={() => setExpenseModalOpen(true)}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add Expense
          </Button>
        </div>
      </div>

      {/* KPI Grid with Featured Forest-Green Total Balance Card */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
        <StatCard
          variant="featured"
          label="Total Balance"
          value={format(summary.totalBalance)}
          sublabel={`Net of ${format(summary.totalIncome)} income`}
          icon={<Wallet className="h-5 w-5" aria-hidden="true" />}
        />
        <StatCard
          label="Monthly Income"
          value={format(summary.monthlyIncome)}
          trend={summary.incomeChangePct}
          trendPositiveIsGood
          sublabel="vs last month"
          icon={<TrendingUp className="h-5 w-5" aria-hidden="true" />}
          iconContainerClassName="bg-success-light text-success"
        />
        <StatCard
          label="Monthly Expenses"
          value={format(summary.monthlyExpenses)}
          trend={summary.expenseChangePct}
          trendPositiveIsGood={false}
          sublabel="vs last month"
          icon={<TrendingDown className="h-5 w-5" aria-hidden="true" />}
          iconContainerClassName="bg-danger-light text-danger"
        />
        <StatCard
          label="Monthly Savings"
          value={format(summary.monthlySavings)}
          sublabel={`${summary.savingsRate.toFixed(1)}% savings rate`}
          icon={<PiggyBank className="h-5 w-5" aria-hidden="true" />}
          iconContainerClassName="bg-primary-light text-primary-ink"
        />
        <StatCard
          label="Available Budget"
          value={format(summary.availableBudget)}
          sublabel={
            summary.totalBudgeted > 0
              ? `of ${format(summary.totalBudgeted)} budgeted`
              : "No monthly budgets set"
          }
          icon={<Target className="h-5 w-5" aria-hidden="true" />}
          iconContainerClassName="bg-warning-light text-warning"
        />
      </div>

      {/* Financial Status & Theme Inspiration Card */}
      <FinancialStatusCard
        summary={summary}
        budgetAlerts={budgetAlerts}
        goalsCount={savingsGoals.length}
        completedGoalsCount={savingsGoals.filter((g) => g.status === "completed").length}
      />

      {/* Financial Summary Strip */}
      <Card>
        <CardContent className="p-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-border">
          <div className="pt-1 sm:pt-0 sm:pr-4">
            <p className="text-xs font-medium text-muted">All-Time Income</p>
            <p className="mt-1 text-lg font-financial text-text">{format(summary.totalIncome)}</p>
          </div>
          <div className="pt-3 sm:pt-0 sm:px-4">
            <p className="text-xs font-medium text-muted">All-Time Expenses</p>
            <p className="mt-1 text-lg font-financial text-danger">{format(summary.totalExpenses)}</p>
          </div>
          <div className="pt-3 sm:pt-0 sm:px-4">
            <p className="text-xs font-medium text-muted">Budget Spent ({formatMonthLabel(currentMonthStart, true)})</p>
            <p className="mt-1 text-lg font-financial text-text">{format(summary.totalBudgetSpent)}</p>
          </div>
          <div className="pt-3 sm:pt-0 sm:pl-4">
            <p className="text-xs font-medium text-muted">Saved Across Goals</p>
            <p className="mt-1 text-lg font-financial text-success">{format(summary.totalSavedInGoals)}</p>
          </div>
        </CardContent>
      </Card>

      {/* Primary Charts Row */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Income vs Expenses</CardTitle>
              <p className="text-xs text-muted mt-0.5">6-month cash flow comparison</p>
            </div>
            <Link
              to="/analytics"
              className="text-xs font-semibold text-primary-ink hover:underline inline-flex items-center gap-1"
            >
              Full report <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </CardHeader>
          <CardContent>
            <IncomeExpenseChart data={monthlyTrends} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Expense Breakdown</CardTitle>
            <p className="text-xs text-muted mt-0.5">{formatMonthLabel(currentMonthStart)}</p>
          </CardHeader>
          <CardContent>
            <CategoryDonutChart data={categoryBreakdown} heightClass="h-52" />
          </CardContent>
        </Card>
      </div>

      {/* Monthly Cash Flow Visualization */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Monthly Cash Flow</CardTitle>
            <p className="text-xs text-muted mt-0.5">Income and expense trajectory over the past 6 months</p>
          </div>
          <Badge variant="info">{formatMonthLabel(currentMonthStart, true)}</Badge>
        </CardHeader>
        <CardContent>
          <SpendingTrendChart data={monthlyTrends} mode="spending" heightClass="h-64" />
        </CardContent>
      </Card>

      {/* Bottom Operational Row: Recent Transactions, Budget Overview, Savings Progress */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent Transactions */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Transactions</CardTitle>
            <Link
              to="/expenses"
              className="text-xs font-semibold text-primary-ink hover:underline"
            >
              View all
            </Link>
          </CardHeader>
          <CardContent>
            {recentTransactions.length === 0 ? (
              <EmptyState
                icon={<Receipt className="h-5 w-5" aria-hidden="true" />}
                title="No transactions yet"
                description="Record your first expense or income entry to see live activity."
                className="py-6"
              />
            ) : (
              <div className="divide-y divide-border/70">
                {recentTransactions.map((txn) => {
                  const cat = categoryMap.get(txn.categoryId);
                  return (
                    <div
                      key={txn.id}
                      className="flex items-center justify-between py-3 first:pt-0 last:pb-0 gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={cn(
                            "h-9 w-9 rounded-xl flex items-center justify-center flex-shrink-0",
                            txn.type === "income"
                              ? "bg-primary-light text-primary-ink"
                              : "bg-surface-subtle text-text-secondary"
                          )}
                        >
                          <CategoryIcon name={cat?.icon} className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-text truncate">{txn.description}</p>
                          <p className="text-xs text-muted truncate">
                            {txn.categoryName} · {formatDisplayDate(txn.date)}
                          </p>
                        </div>
                      </div>
                      <span
                        className={cn(
                          "text-sm font-bold font-heading tabular-nums flex-shrink-0",
                          txn.type === "income" ? "text-success" : "text-danger"
                        )}
                      >
                        {txn.type === "income" ? "+" : "-"}
                        {format(txn.amount)}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Budget Overview */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Budget Overview</CardTitle>
            <Link
              to="/budgets"
              className="text-xs font-semibold text-primary-ink hover:underline"
            >
              Manage
            </Link>
          </CardHeader>
          <CardContent>
            {currentMonthBudgets.length === 0 ? (
              <EmptyState
                icon={<Target className="h-5 w-5" aria-hidden="true" />}
                title="No monthly budgets"
                description="Set category spending limits to monitor your monthly budget."
                className="py-6"
                action={
                  <Link to="/budgets">
                    <Button type="button" size="sm" variant="outline">
                      Create Budget
                    </Button>
                  </Link>
                }
              />
            ) : (
              <div className="space-y-4">
                {currentMonthBudgets.slice(0, 5).map((b) => (
                  <div key={b.id} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-semibold text-text truncate">
                        {b.category?.name ?? "Category"}
                      </span>
                      <div className="flex items-center gap-2 flex-shrink-0 tabular-nums">
                        <span className="text-xs text-muted">
                          {format(b.spent)} / {format(b.amount)}
                        </span>
                        <Badge
                          variant={
                            b.status === "over_budget"
                              ? "danger"
                              : b.status === "near_limit"
                              ? "warning"
                              : "lime"
                          }
                        >
                          {b.percentage.toFixed(0)}%
                        </Badge>
                      </div>
                    </div>
                    <ProgressBar
                      value={b.percentage}
                      heightClass="h-2"
                      tone={
                        b.status === "over_budget"
                          ? "danger"
                          : b.status === "near_limit"
                          ? "warning"
                          : "lime"
                      }
                    />
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Savings Goal Progress */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Savings Goal Progress</CardTitle>
            <Link
              to="/savings"
              className="text-xs font-semibold text-primary-ink hover:underline"
            >
              View goals
            </Link>
          </CardHeader>
          <CardContent>
            {savingsGoals.length === 0 ? (
              <EmptyState
                icon={<PiggyBank className="h-5 w-5" aria-hidden="true" />}
                title="No savings goals"
                description="Create a target fund and track contributions over time."
                className="py-6"
                action={
                  <Link to="/savings">
                    <Button type="button" size="sm" variant="outline">
                      Create Goal
                    </Button>
                  </Link>
                }
              />
            ) : (
              <div className="space-y-4">
                {savingsGoals.slice(0, 4).map((goal) => {
                  const pct = goal.targetAmount > 0 ? (goal.currentAmount / goal.targetAmount) * 100 : 0;
                  return (
                    <div key={goal.id} className="space-y-1.5">
                      <div className="flex items-center justify-between text-sm gap-2">
                        <span className="font-semibold text-text truncate">{goal.name}</span>
                        <span className="text-xs font-semibold text-text-secondary tabular-nums flex-shrink-0">
                          {format(goal.currentAmount)} / {format(goal.targetAmount)}
                        </span>
                      </div>
                      <ProgressBar
                        value={pct}
                        heightClass="h-2"
                        tone={goal.status === "completed" ? "forest" : "lime"}
                      />
                      <p className="text-xs text-muted flex justify-between">
                        <span>{Math.min(pct, 100).toFixed(1)}% saved</span>
                        <span>Target: {formatDisplayDate(goal.targetDate)}</span>
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <ExpenseFormDialog
        open={expenseModalOpen}
        onOpenChange={setExpenseModalOpen}
        categories={expenseCategories}
        onSubmit={handleAddExpense}
      />

      <IncomeFormDialog
        open={incomeModalOpen}
        onOpenChange={setIncomeModalOpen}
        categories={incomeCategories}
        onSubmit={handleAddIncome}
      />
    </div>
  );
}
