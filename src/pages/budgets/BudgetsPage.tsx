import { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Badge } from "../../components/ui/Badge";
import { AlertDialog } from "../../components/ui/Dialog";
import { EmptyState } from "../../components/ui/EmptyState";
import { ProgressBar } from "../../components/ui/ProgressBar";
import { CategoryIcon } from "../../components/ui/CategoryIcon";
import { Skeleton } from "../../components/ui/Skeleton";
import { BudgetFormDialog } from "../../components/forms/BudgetFormDialog";
import { useCurrency, useFinance } from "../../hooks/useAppHooks";
import { toast } from "../../components/ui/toastStore";
import { formatMonthLabel, getCurrentMonthStart, toMonthStart, toYearMonth } from "../../utils/date";
import { roundToOneDecimal, subtractAmounts, sumAmounts, toCents } from "../../utils/finance";
import { cn } from "../../lib/utils";
import type { Budget, BudgetWithProgress, CreateBudgetInput } from "../../types";
import { Plus, Edit, Trash2, Target, AlertTriangle, History } from "lucide-react";

export function BudgetsPage() {
  const { format } = useCurrency();
  const {
    expenseCategories,
    budgetsWithProgress,
    isLoading,
    createBudget,
    updateBudget,
    deleteBudget,
  } = useFinance();

  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonthStart());
  const [formOpen, setFormOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null);
  const [deletingBudget, setDeletingBudget] = useState<BudgetWithProgress | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const selectedYm = toYearMonth(selectedMonth);

  const monthlyBudgets = useMemo(
    () =>
      budgetsWithProgress
        .filter((b) => toYearMonth(b.month) === selectedYm)
        .sort((a, b) => b.percentage - a.percentage),
    [budgetsWithProgress, selectedYm]
  );

  const totals = useMemo(() => {
    const budgeted = sumAmounts(monthlyBudgets.map((b) => b.amount));
    const spent = sumAmounts(monthlyBudgets.map((b) => b.spent));
    const remaining = Math.max(0, subtractAmounts(budgeted, spent));
    const pct =
      toCents(budgeted) > 0 ? roundToOneDecimal((toCents(spent) / toCents(budgeted)) * 100) : 0;
    const alertCount = monthlyBudgets.filter((b) => b.status !== "on_track").length;
    return { budgeted, spent, remaining, pct, alertCount };
  }, [monthlyBudgets]);

  const budgetHistory = useMemo(() => {
    const byMonth = new Map<string, BudgetWithProgress[]>();
    for (const b of budgetsWithProgress) {
      const ym = toYearMonth(b.month);
      const list = byMonth.get(ym) ?? [];
      list.push(b);
      byMonth.set(ym, list);
    }
    return Array.from(byMonth.entries())
      .map(([ym, items]) => {
        const budgeted = sumAmounts(items.map((i) => i.amount));
        const spent = sumAmounts(items.map((i) => i.spent));
        const pct =
          toCents(budgeted) > 0
            ? roundToOneDecimal((toCents(spent) / toCents(budgeted)) * 100)
            : 0;
        return {
          ym,
          monthStart: `${ym}-01`,
          count: items.length,
          budgeted,
          spent,
          remaining: Math.max(0, subtractAmounts(budgeted, spent)),
          pct,
        };
      })
      .sort((a, b) => b.ym.localeCompare(a.ym));
  }, [budgetsWithProgress]);

  const handleSaveBudget = async (data: CreateBudgetInput) => {
    if (editingBudget) {
      await updateBudget(editingBudget.id, data);
      toast.success("Budget updated", "Monthly category limit updated.");
    } else {
      await createBudget(data);
      toast.success("Budget created", "Monthly spending limit has been set.");
    }
    setEditingBudget(null);
  };

  const handleConfirmDelete = async () => {
    if (!deletingBudget) return;
    setIsDeleting(true);
    try {
      await deleteBudget(deletingBudget.id);
      toast.success("Budget deleted", "Budget has been removed.");
      setDeletingBudget(null);
    } catch (err) {
      toast.error("Delete failed", err instanceof Error ? err.message : "Could not delete budget.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-text font-heading">Budgets</h2>
          <p className="text-sm text-muted mt-0.5">
            Monthly category limits for {formatMonthLabel(selectedMonth)}
          </p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <input
            type="month"
            aria-label="Select budget month"
            value={selectedYm}
            onChange={(e) => e.target.value && setSelectedMonth(toMonthStart(e.target.value))}
            className="h-10 rounded-[12px] border border-border bg-surface text-text px-3.5 text-sm focus:border-primary dark:focus:border-accent focus:outline-none"
          />
          <Button
            type="button"
            variant="primary"
            onClick={() => {
              setEditingBudget(null);
              setFormOpen(true);
            }}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add Budget
          </Button>
        </div>
      </div>

      {/* Monthly Overview Card */}
      {monthlyBudgets.length > 0 && (
        <Card>
          <CardContent className="p-6">
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-5">
              <div>
                <p className="text-xs font-medium text-muted">Total Budgeted</p>
                <p className="text-2xl font-financial text-text mt-1">{format(totals.budgeted)}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-muted">Spent So Far</p>
                <p className="text-2xl font-financial text-danger mt-1">{format(totals.spent)}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-muted">Remaining Headroom</p>
                <p className="text-2xl font-financial text-success mt-1">{format(totals.remaining)}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-muted">Overall Utilization</p>
                <p className="text-2xl font-financial text-text mt-1">{totals.pct.toFixed(1)}%</p>
              </div>
            </div>
            <ProgressBar
              value={totals.pct}
              heightClass="h-3"
              tone={totals.pct > 100 ? "danger" : totals.pct >= 80 ? "warning" : "lime"}
            />
            {totals.alertCount > 0 && (
              <div className="mt-4 inline-flex items-center gap-2 rounded-xl bg-warning-light px-3.5 py-2 text-xs font-medium text-[#6E4909] dark:text-warning">
                <AlertTriangle className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
                <span>
                  {totals.alertCount}{" "}
                  {totals.alertCount === 1 ? "category has" : "categories have"} reached or exceeded your alert threshold.
                </span>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Category Budget Cards */}
      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <Skeleton key={n} className="h-52" />
          ))}
        </div>
      ) : monthlyBudgets.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Target className="h-6 w-6" aria-hidden="true" />}
            title={`No budgets set for ${formatMonthLabel(selectedMonth)}`}
            description="Create category budgets to automatically track your expenses against monthly limits."
            action={
              <Button type="button" onClick={() => setFormOpen(true)}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                Create Monthly Budget
              </Button>
            }
          />
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {monthlyBudgets.map((budget) => {
            const isOver = budget.status === "over_budget";
            const isNear = budget.status === "near_limit";

            return (
              <Card key={budget.id} hoverable>
                <CardContent className="p-5 sm:p-6">
                  <div className="flex items-center justify-between mb-4 gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className="h-9 w-9 rounded-xl flex items-center justify-center flex-shrink-0"
                        style={{
                          backgroundColor: `${budget.category?.color ?? "#073B32"}1a`,
                          color: budget.category?.color ?? "#073B32",
                        }}
                      >
                        <CategoryIcon name={budget.category?.icon} className="h-4 w-4" />
                      </div>
                      <h3 className="font-semibold text-text font-heading truncate">
                        {budget.category?.name ?? "Category"}
                      </h3>
                    </div>
                    <Badge variant={isOver ? "danger" : isNear ? "warning" : "lime"}>
                      {isOver ? "Over Budget" : isNear ? "Near Limit" : "On Track"}
                    </Badge>
                  </div>

                  <div className="space-y-2 mb-4 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted">Spent</span>
                      <span className="font-bold font-heading text-text tabular-nums">{format(budget.spent)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted">Monthly Limit</span>
                      <span className="font-semibold text-text-secondary tabular-nums">{format(budget.amount)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted">{isOver ? "Over By" : "Remaining"}</span>
                      <span
                        className={cn(
                          "font-bold font-heading tabular-nums",
                          isOver ? "text-danger" : "text-success"
                        )}
                      >
                        {isOver ? format(budget.overAmount) : format(budget.remaining)}
                      </span>
                    </div>
                  </div>

                  <ProgressBar
                    value={budget.percentage}
                    heightClass="h-2.5"
                    tone={isOver ? "danger" : isNear ? "warning" : "lime"}
                  />

                  <div className="flex items-center justify-between pt-3.5 mt-1 text-xs text-muted">
                    <span className="tabular-nums font-semibold">{budget.percentage.toFixed(1)}% used</span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingBudget(budget);
                          setFormOpen(true);
                        }}
                        className="p-1.5 text-muted hover:text-[#073B32] dark:hover:text-[#F2F5F3] hover:bg-primary-light/70 rounded-xl transition-colors cursor-pointer"
                        aria-label="Edit budget"
                      >
                        <Edit className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingBudget(budget)}
                        className="p-1.5 text-muted hover:text-danger hover:bg-danger-light rounded-xl transition-colors cursor-pointer"
                        aria-label="Delete budget"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Budget History */}
      {budgetHistory.length > 0 && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div className="flex items-center gap-2">
              <History className="h-4 w-4 text-[#073B32] dark:text-[#F2F5F3]" aria-hidden="true" />
              <CardTitle>Budget History</CardTitle>
            </div>
            <span className="text-xs text-muted">Click a month to view allocations</span>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-surface-subtle/70 border-b border-border">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-muted uppercase tracking-wider">
                      Month
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-semibold text-muted uppercase tracking-wider">
                      Categories
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-semibold text-muted uppercase tracking-wider">
                      Budgeted
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-semibold text-muted uppercase tracking-wider">
                      Spent
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-semibold text-muted uppercase tracking-wider">
                      Utilization
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/70">
                  {budgetHistory.map((row) => (
                    <tr
                      key={row.ym}
                      onClick={() => setSelectedMonth(row.monthStart)}
                      className={cn(
                        "cursor-pointer transition-colors hover:bg-surface-subtle/60",
                        row.ym === selectedYm && "bg-primary-light/40"
                      )}
                    >
                      <td className="px-6 py-3.5 font-semibold text-text">
                        {formatMonthLabel(row.monthStart)}
                      </td>
                      <td className="px-6 py-3.5 text-right text-text-secondary tabular-nums">
                        {row.count}
                      </td>
                      <td className="px-6 py-3.5 text-right font-semibold text-text tabular-nums">
                        {format(row.budgeted)}
                      </td>
                      <td className="px-6 py-3.5 text-right font-semibold text-danger tabular-nums">
                        {format(row.spent)}
                      </td>
                      <td className="px-6 py-3.5 text-right">
                        <Badge
                          variant={
                            row.pct > 100 ? "danger" : row.pct >= 80 ? "warning" : "lime"
                          }
                        >
                          {row.pct.toFixed(1)}%
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      <BudgetFormDialog
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open);
          if (!open) setEditingBudget(null);
        }}
        categories={expenseCategories}
        defaultMonth={selectedMonth}
        initialBudget={editingBudget}
        onSubmit={handleSaveBudget}
      />

      <AlertDialog
        open={Boolean(deletingBudget)}
        onOpenChange={(open) => !open && setDeletingBudget(null)}
        title="Delete Budget"
        description={
          deletingBudget
            ? `Delete the ${deletingBudget.category?.name ?? ""} budget for ${formatMonthLabel(deletingBudget.month)}?`
            : ""
        }
        confirmText="Delete Budget"
        variant="danger"
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
