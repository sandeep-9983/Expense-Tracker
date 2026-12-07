import { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/Card";
import { Select, type SelectOption } from "../../components/ui/Select";
import { Button } from "../../components/ui/Button";
import { StatCard } from "../../components/ui/StatCard";
import { Tabs, type TabOption } from "../../components/ui/Tabs";
import { ProgressBar } from "../../components/ui/ProgressBar";
import { IncomeExpenseChart } from "../../components/charts/IncomeExpenseChart";
import { CategoryDonutChart } from "../../components/charts/CategoryDonutChart";
import { SpendingTrendChart } from "../../components/charts/SpendingTrendChart";
import { useCurrency, useFinance } from "../../hooks/useAppHooks";
import { exportService } from "../../services/exportService";
import { toast } from "../../components/ui/toastStore";
import {
  getCurrentMonthStart,
  getMonthDateBounds,
  getMonthStartsInRange,
  getOffsetMonthStart,
  getRecentMonthStarts,
  isDateInRange,
  todayISO,
} from "../../utils/date";
import {
  computeCategoryBreakdown,
  computeDailyTrends,
  computeMonthlyTrends,
  computeWeeklyTrends,
  roundToOneDecimal,
  subtractAmounts,
  sumAmounts,
  toCents,
} from "../../utils/finance";
import { Download, TrendingUp, TrendingDown, PiggyBank, BarChart3, Flame } from "lucide-react";

type PeriodKey = "this_month" | "last_3_months" | "last_6_months" | "this_year" | "custom";
type GranularityKey = "daily" | "weekly" | "monthly";

const PERIOD_OPTIONS: SelectOption[] = [
  { value: "this_month", label: "This Month" },
  { value: "last_3_months", label: "Last 3 Months" },
  { value: "last_6_months", label: "Last 6 Months" },
  { value: "this_year", label: "Year to Date" },
  { value: "custom", label: "Custom Date Range" },
];

const GRANULARITY_TABS: TabOption<GranularityKey>[] = [
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
  { value: "monthly", label: "Monthly" },
];

export function AnalyticsPage() {
  const { format } = useCurrency();
  const { categories, expenses, income, summary } = useFinance();

  const currentMonthStart = getCurrentMonthStart();
  const [period, setPeriod] = useState<PeriodKey>("last_6_months");
  const [granularity, setGranularity] = useState<GranularityKey>("monthly");
  const [customFrom, setCustomFrom] = useState(getOffsetMonthStart(currentMonthStart, -2));
  const [customTo, setCustomTo] = useState(todayISO());

  const dateBounds = useMemo(() => {
    if (period === "this_month") {
      return getMonthDateBounds(currentMonthStart);
    }
    if (period === "last_3_months") {
      return { from: getOffsetMonthStart(currentMonthStart, -2), to: todayISO() };
    }
    if (period === "last_6_months") {
      return { from: getOffsetMonthStart(currentMonthStart, -5), to: todayISO() };
    }
    if (period === "this_year") {
      const year = currentMonthStart.slice(0, 4);
      return { from: `${year}-01-01`, to: todayISO() };
    }
    return { from: customFrom, to: customTo };
  }, [period, currentMonthStart, customFrom, customTo]);

  const filteredExpenses = useMemo(
    () => expenses.filter((e) => isDateInRange(e.date, dateBounds.from, dateBounds.to)),
    [expenses, dateBounds]
  );

  const filteredIncome = useMemo(
    () => income.filter((i) => isDateInRange(i.date, dateBounds.from, dateBounds.to)),
    [income, dateBounds]
  );

  const periodStats = useMemo(() => {
    const totalIncome = sumAmounts(filteredIncome.map((i) => i.amount));
    const totalExpenses = sumAmounts(filteredExpenses.map((e) => e.amount));
    const netSavings = subtractAmounts(totalIncome, totalExpenses);
    const savingsRate =
      toCents(totalIncome) > 0
        ? roundToOneDecimal((toCents(netSavings) / toCents(totalIncome)) * 100)
        : 0;
    return { totalIncome, totalExpenses, netSavings, savingsRate };
  }, [filteredIncome, filteredExpenses]);

  const trendMonthStarts = useMemo(() => {
    if (period === "this_month") return [currentMonthStart];
    if (period === "last_3_months") return getRecentMonthStarts(3, currentMonthStart);
    if (period === "this_year") {
      const currentMonthNum = Number(currentMonthStart.slice(5, 7));
      return getRecentMonthStarts(currentMonthNum, currentMonthStart);
    }
    if (period === "custom") {
      return getMonthStartsInRange(dateBounds.from, dateBounds.to);
    }
    return getRecentMonthStarts(6, currentMonthStart);
  }, [period, currentMonthStart, dateBounds.from, dateBounds.to]);

  const chartTrends = useMemo(() => {
    if (granularity === "daily") {
      return computeDailyTrends(filteredExpenses, filteredIncome, dateBounds.from, dateBounds.to);
    }
    if (granularity === "weekly") {
      return computeWeeklyTrends(filteredExpenses, filteredIncome, dateBounds.from, dateBounds.to);
    }
    return computeMonthlyTrends(filteredExpenses, filteredIncome, trendMonthStarts);
  }, [granularity, filteredExpenses, filteredIncome, dateBounds.from, dateBounds.to, trendMonthStarts]);

  const categoryBreakdown = useMemo(
    () => computeCategoryBreakdown(filteredExpenses, categories),
    [filteredExpenses, categories]
  );

  const handleExportCsv = () => {
    exportService.downloadTransactionsCsv(filteredExpenses, filteredIncome, categories);
    toast.success("Report exported", "CSV file downloaded for the selected period.");
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-text font-heading">Financial Analytics</h2>
          <p className="text-sm text-muted mt-0.5">
            Cash flow, category spending, and comparisons ({dateBounds.from} to {dateBounds.to})
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Tabs
            options={GRANULARITY_TABS}
            value={granularity}
            onChange={setGranularity}
          />
          <Select
            aria-label="Analytics period"
            options={PERIOD_OPTIONS}
            value={period}
            onChange={(e) => setPeriod(e.target.value as PeriodKey)}
            className="w-44 h-10 py-2"
          />
          {period === "custom" && (
            <div className="flex items-center gap-2">
              <input
                type="date"
                aria-label="Custom start date"
                value={customFrom}
                onChange={(e) => setCustomFrom(e.target.value)}
                className="h-10 rounded-[11px] border border-border bg-surface text-text px-2.5 text-xs"
              />
              <span className="text-xs text-muted">to</span>
              <input
                type="date"
                aria-label="Custom end date"
                value={customTo}
                onChange={(e) => setCustomTo(e.target.value)}
                className="h-10 rounded-[11px] border border-border bg-surface text-text px-2.5 text-xs"
              />
            </div>
          )}
          <Button type="button" variant="outline" onClick={handleExportCsv}>
            <Download className="h-4 w-4" aria-hidden="true" />
            Export CSV
          </Button>
        </div>
      </div>

      {/* Period Summary Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Period Income"
          value={format(periodStats.totalIncome)}
          trend={summary.incomeChangePct}
          trendPositiveIsGood
          sublabel={`${filteredIncome.length} income entries`}
          icon={<TrendingUp className="h-5 w-5" aria-hidden="true" />}
          iconContainerClassName="bg-success-light text-success"
        />
        <StatCard
          label="Period Expenses"
          value={format(periodStats.totalExpenses)}
          trend={summary.expenseChangePct}
          trendPositiveIsGood={false}
          sublabel={`${filteredExpenses.length} expense transactions`}
          icon={<TrendingDown className="h-5 w-5" aria-hidden="true" />}
          iconContainerClassName="bg-danger-light text-danger"
        />
        <StatCard
          label="Net Savings"
          value={format(periodStats.netSavings)}
          sublabel="Income minus expenses"
          icon={<PiggyBank className="h-5 w-5" aria-hidden="true" />}
          iconContainerClassName="bg-primary-light text-[#073B32] dark:text-[#F2F5F3]"
        />
        <StatCard
          variant="featured"
          label="Savings Rate"
          value={`${periodStats.savingsRate.toFixed(1)}%`}
          sublabel="Of total period income"
          icon={<BarChart3 className="h-5 w-5" aria-hidden="true" />}
        />
      </div>

      {/* Charts Row 1 */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Income vs Expenses Comparison</CardTitle>
          </CardHeader>
          <CardContent>
            <IncomeExpenseChart data={chartTrends} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Category-wise Spending</CardTitle>
          </CardHeader>
          <CardContent>
            <CategoryDonutChart data={categoryBreakdown} heightClass="h-56" />
          </CardContent>
        </Card>
      </div>

      {/* Charts Row 2 */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Spending Trends</CardTitle>
          </CardHeader>
          <CardContent>
            <SpendingTrendChart data={chartTrends} mode="spending" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Net Savings Trends</CardTitle>
          </CardHeader>
          <CardContent>
            <SpendingTrendChart data={chartTrends} mode="savings" />
          </CardContent>
        </Card>
      </div>

      {/* Highest Spending Categories + Financial Report Table */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Flame className="h-4 w-4 text-warning" aria-hidden="true" />
              Highest Spending Categories
            </CardTitle>
          </CardHeader>
          <CardContent>
            {categoryBreakdown.length === 0 ? (
              <p className="text-sm text-muted py-6 text-center">
                No expenses recorded for this range.
              </p>
            ) : (
              <div className="space-y-4">
                {categoryBreakdown.slice(0, 5).map((cat, idx) => (
                  <div key={cat.categoryId} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-semibold text-text truncate">
                        {idx + 1}. {cat.category}
                      </span>
                      <span className="font-bold font-heading text-text tabular-nums">
                        {format(cat.amount)}
                      </span>
                    </div>
                    <ProgressBar
                      value={cat.percentage}
                      heightClass="h-2"
                      tone={idx === 0 ? "forest" : "lime"}
                    />
                    <p className="text-xs text-muted flex justify-between">
                      <span>{cat.count} transactions</span>
                      <span className="tabular-nums">{cat.percentage.toFixed(1)}% of spending</span>
                    </p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>
              {granularity === "daily"
                ? "Daily Financial Report"
                : granularity === "weekly"
                ? "Weekly Financial Report"
                : "Monthly Financial Report"}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto max-h-[380px]">
              <table className="w-full text-sm">
                <thead className="bg-surface-subtle/70 border-b border-border sticky top-0">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-muted uppercase tracking-wider">
                      {granularity === "daily" ? "Day" : granularity === "weekly" ? "Week" : "Month"}
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-semibold text-muted uppercase tracking-wider">
                      Income
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-semibold text-muted uppercase tracking-wider">
                      Expenses
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-semibold text-muted uppercase tracking-wider">
                      Net Savings
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-semibold text-muted uppercase tracking-wider">
                      Savings Rate
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/70">
                  {chartTrends.map((row) => {
                    const rate = row.income > 0 ? roundToOneDecimal((row.savings / row.income) * 100) : 0;
                    return (
                      <tr key={row.monthKey} className="hover:bg-surface-subtle/50 transition-colors">
                        <td className="px-6 py-3.5 font-semibold text-text">{row.month}</td>
                        <td className="px-6 py-3.5 text-right text-success font-semibold tabular-nums">
                          {format(row.income)}
                        </td>
                        <td className="px-6 py-3.5 text-right text-danger font-semibold tabular-nums">
                          {format(row.expenses)}
                        </td>
                        <td
                          className={`px-6 py-3.5 text-right font-bold font-heading tabular-nums ${
                            row.savings >= 0 ? "text-text" : "text-danger"
                          }`}
                        >
                          {format(row.savings)}
                        </td>
                        <td className="px-6 py-3.5 text-right text-text-secondary tabular-nums">
                          {rate.toFixed(1)}%
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
