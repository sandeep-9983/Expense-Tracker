import { useMemo, useState } from "react";
import { Card, CardContent } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Select, type SelectOption } from "../../components/ui/Select";
import { Badge } from "../../components/ui/Badge";
import { StatCard } from "../../components/ui/StatCard";
import { AlertDialog, Dialog } from "../../components/ui/Dialog";
import { EmptyState } from "../../components/ui/EmptyState";
import { Pagination } from "../../components/ui/Pagination";
import { CategoryIcon } from "../../components/ui/CategoryIcon";
import { Skeleton } from "../../components/ui/Skeleton";
import { ExpenseFormDialog } from "../../components/forms/ExpenseFormDialog";
import { CategoryFormDialog } from "../../components/forms/CategoryFormDialog";
import { useCurrency, useFinance } from "../../hooks/useAppHooks";
import { toast } from "../../components/ui/toastStore";
import { formatDisplayDate, getCurrentMonthStart, isDateInRange, toYearMonth } from "../../utils/date";
import { sumAmounts } from "../../utils/finance";
import {
  PAYMENT_METHODS,
  type CreateCategoryInput,
  type CreateExpenseInput,
  type Expense,
} from "../../types";
import { Plus, Search, RotateCcw, Edit, Trash2, Eye, Receipt, Tag, TrendingDown, Calendar } from "lucide-react";

type SortOption = "date_desc" | "date_asc" | "amount_desc" | "amount_asc" | "desc_asc";

const PAGE_SIZE = 10;

export function ExpensesPage() {
  const { format } = useCurrency();
  const {
    expenseCategories,
    expenses,
    isLoading,
    createExpense,
    updateExpense,
    deleteExpense,
    createCategory,
  } = useFinance();

  const [formOpen, setFormOpen] = useState(false);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [viewingExpense, setViewingExpense] = useState<Expense | null>(null);
  const [deletingExpense, setDeletingExpense] = useState<Expense | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("date_desc");
  const [page, setPage] = useState(1);

  const categoryMap = useMemo(
    () => new Map(expenseCategories.map((c) => [c.id, c])),
    [expenseCategories]
  );

  const categoryOptions: SelectOption[] = useMemo(
    () => [
      { value: "", label: "All Categories" },
      ...expenseCategories.map((c) => ({ value: c.id, label: c.name })),
    ],
    [expenseCategories]
  );

  const paymentOptions: SelectOption[] = [
    { value: "", label: "All Methods" },
    ...PAYMENT_METHODS.map((pm) => ({ value: pm, label: pm })),
  ];

  const sortOptions: SelectOption[] = [
    { value: "date_desc", label: "Newest First" },
    { value: "date_asc", label: "Oldest First" },
    { value: "amount_desc", label: "Amount: High to Low" },
    { value: "amount_asc", label: "Amount: Low to High" },
    { value: "desc_asc", label: "Description: A–Z" },
  ];

  const filteredExpenses = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = expenses.filter((exp) => {
      const catName = categoryMap.get(exp.categoryId)?.name ?? "";
      const matchesSearch =
        !q ||
        exp.description.toLowerCase().includes(q) ||
        exp.notes.toLowerCase().includes(q) ||
        catName.toLowerCase().includes(q) ||
        exp.paymentMethod.toLowerCase().includes(q);
      const matchesCategory = !categoryFilter || exp.categoryId === categoryFilter;
      const matchesPayment = !paymentFilter || exp.paymentMethod === paymentFilter;
      const matchesDate = isDateInRange(exp.date, dateFrom || undefined, dateTo || undefined);
      return matchesSearch && matchesCategory && matchesPayment && matchesDate;
    });

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case "date_asc":
          return a.date.localeCompare(b.date);
        case "amount_desc":
          return b.amount - a.amount;
        case "amount_asc":
          return a.amount - b.amount;
        case "desc_asc":
          return a.description.localeCompare(b.description);
        case "date_desc":
        default:
          return b.date.localeCompare(a.date);
      }
    });
  }, [expenses, categoryMap, search, categoryFilter, paymentFilter, dateFrom, dateTo, sortBy]);

  const totalFilteredAmount = useMemo(
    () => sumAmounts(filteredExpenses.map((e) => e.amount)),
    [filteredExpenses]
  );

  const currentMonthTotal = useMemo(() => {
    const ym = toYearMonth(getCurrentMonthStart());
    return sumAmounts(expenses.filter((e) => toYearMonth(e.date) === ym).map((e) => e.amount));
  }, [expenses]);

  const totalPages = Math.max(1, Math.ceil(filteredExpenses.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedExpenses = filteredExpenses.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const resetFilters = () => {
    setSearch("");
    setCategoryFilter("");
    setPaymentFilter("");
    setDateFrom("");
    setDateTo("");
    setSortBy("date_desc");
    setPage(1);
  };

  const handleSaveExpense = async (data: CreateExpenseInput) => {
    if (editingExpense) {
      await updateExpense(editingExpense.id, data);
      toast.success("Expense updated", "Your changes have been saved.");
    } else {
      await createExpense(data);
      toast.success("Expense added", "Your expense has been recorded.");
    }
    setEditingExpense(null);
  };

  const handleConfirmDelete = async () => {
    if (!deletingExpense) return;
    setIsDeleting(true);
    try {
      await deleteExpense(deletingExpense.id);
      toast.success("Expense deleted", "Transaction has been removed.");
      setDeletingExpense(null);
    } catch (err) {
      toast.error("Delete failed", err instanceof Error ? err.message : "Could not delete expense.");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleCreateCategory = async (input: CreateCategoryInput) => {
    await createCategory(input);
    toast.success("Category created", `"${input.name}" is now available.`);
  };

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-text font-heading">Expenses</h2>
          <p className="text-sm text-muted mt-0.5">
            {filteredExpenses.length} matching transactions · Total{" "}
            <span className="font-semibold text-danger tabular-nums">{format(totalFilteredAmount)}</span>
          </p>
        </div>
        <div className="flex items-center gap-2.5 flex-wrap">
          <Button type="button" variant="outline" onClick={() => setCategoryOpen(true)}>
            <Tag className="h-4 w-4" aria-hidden="true" />
            New Category
          </Button>
          <Button
            type="button"
            variant="primary"
            onClick={() => {
              setEditingExpense(null);
              setFormOpen(true);
            }}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add Expense
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Filtered Total"
          value={format(totalFilteredAmount)}
          sublabel={`${filteredExpenses.length} transactions shown`}
          icon={<TrendingDown className="h-5 w-5" aria-hidden="true" />}
          iconContainerClassName="bg-danger-light text-danger"
        />
        <StatCard
          label="This Month"
          value={format(currentMonthTotal)}
          sublabel="Current month spending"
          icon={<Calendar className="h-5 w-5" aria-hidden="true" />}
          iconContainerClassName="bg-primary-light text-[#073B32] dark:text-[#F2F5F3]"
        />
        <StatCard
          label="Categories Used"
          value={`${new Set(filteredExpenses.map((e) => e.categoryId)).size}`}
          sublabel={`Across ${expenseCategories.length} expense categories`}
          icon={<Receipt className="h-5 w-5" aria-hidden="true" />}
          iconContainerClassName="bg-warning-light text-warning"
        />
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4 sm:p-5 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center gap-3">
            <div className="relative flex-1 min-w-0">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted"
                aria-hidden="true"
              />
              <Input
                placeholder="Search description, category, notes..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="pl-10 h-10"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 lg:flex lg:items-center gap-3">
              <Select
                aria-label="Filter by category"
                options={categoryOptions}
                value={categoryFilter}
                onChange={(e) => {
                  setCategoryFilter(e.target.value);
                  setPage(1);
                }}
                className="h-10 py-2 lg:w-40"
              />
              <Select
                aria-label="Filter by payment method"
                options={paymentOptions}
                value={paymentFilter}
                onChange={(e) => {
                  setPaymentFilter(e.target.value);
                  setPage(1);
                }}
                className="h-10 py-2 lg:w-36"
              />
              <Select
                aria-label="Sort expenses"
                options={sortOptions}
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="h-10 py-2 lg:w-44"
              />
            </div>
            <Button type="button" variant="outline" onClick={resetFilters} className="h-10 flex-shrink-0">
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Reset
            </Button>
          </div>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <div className="flex items-center gap-2">
              <label htmlFor="exp-date-from" className="text-xs font-medium text-muted">
                From
              </label>
              <input
                id="exp-date-from"
                type="date"
                value={dateFrom}
                onChange={(e) => {
                  setDateFrom(e.target.value);
                  setPage(1);
                }}
                className="rounded-[10px] border border-border bg-surface text-text px-3 py-1.5 text-xs focus:border-primary dark:focus:border-accent focus:outline-none"
              />
            </div>
            <div className="flex items-center gap-2">
              <label htmlFor="exp-date-to" className="text-xs font-medium text-muted">
                To
              </label>
              <input
                id="exp-date-to"
                type="date"
                value={dateTo}
                onChange={(e) => {
                  setDateTo(e.target.value);
                  setPage(1);
                }}
                className="rounded-[10px] border border-border bg-surface text-text px-3 py-1.5 text-xs focus:border-primary dark:focus:border-accent focus:outline-none"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Transactions List */}
      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6 space-y-3">
              {[1, 2, 3, 4].map((n) => (
                <Skeleton key={n} className="h-14" />
              ))}
            </div>
          ) : filteredExpenses.length === 0 ? (
            <EmptyState
              icon={<Receipt className="h-6 w-6" aria-hidden="true" />}
              title="No expenses match your filters"
              description={
                expenses.length === 0
                  ? "Record your first expense to start tracking your spending."
                  : "Try clearing or adjusting your search and date filters."
              }
              action={
                expenses.length === 0 ? (
                  <Button type="button" onClick={() => setFormOpen(true)}>
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Add Expense
                  </Button>
                ) : (
                  <Button type="button" variant="outline" onClick={resetFilters}>
                    Clear Filters
                  </Button>
                )
              }
            />
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-surface-subtle/70 border-b border-border">
                    <tr>
                      <th className="px-6 py-3.5 text-left text-xs font-semibold text-muted uppercase tracking-wider">
                        Date
                      </th>
                      <th className="px-6 py-3.5 text-left text-xs font-semibold text-muted uppercase tracking-wider">
                        Description
                      </th>
                      <th className="px-6 py-3.5 text-left text-xs font-semibold text-muted uppercase tracking-wider">
                        Category
                      </th>
                      <th className="px-6 py-3.5 text-left text-xs font-semibold text-muted uppercase tracking-wider">
                        Payment
                      </th>
                      <th className="px-6 py-3.5 text-right text-xs font-semibold text-muted uppercase tracking-wider">
                        Amount
                      </th>
                      <th className="px-6 py-3.5 text-right text-xs font-semibold text-muted uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/70">
                    {paginatedExpenses.map((expense) => {
                      const cat = categoryMap.get(expense.categoryId);
                      return (
                        <tr key={expense.id} className="hover:bg-surface-subtle/50 transition-colors">
                          <td className="px-6 py-4 whitespace-nowrap text-text-secondary tabular-nums">
                            {formatDisplayDate(expense.date)}
                          </td>
                          <td className="px-6 py-4">
                            <p className="font-semibold text-text">{expense.description}</p>
                            {expense.notes && (
                              <p className="text-xs text-muted truncate max-w-xs">{expense.notes}</p>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold bg-surface-subtle text-text">
                              <span
                                className="h-5 w-5 rounded-full flex items-center justify-center"
                                style={{
                                  backgroundColor: `${cat?.color ?? "#64748b"}20`,
                                  color: cat?.color ?? "#64748b",
                                }}
                              >
                                <CategoryIcon name={cat?.icon} className="h-3 w-3" />
                              </span>
                              {cat?.name ?? "Other"}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <Badge variant="default">{expense.paymentMethod}</Badge>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right font-bold font-heading text-danger tabular-nums">
                            -{format(expense.amount)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right">
                            <div className="flex items-center justify-end gap-1">
                              <button
                                type="button"
                                onClick={() => setViewingExpense(expense)}
                                className="p-2 text-muted hover:text-text hover:bg-surface-subtle rounded-xl transition-colors cursor-pointer"
                                aria-label="View expense details"
                              >
                                <Eye className="h-4 w-4" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingExpense(expense);
                                  setFormOpen(true);
                                }}
                                className="p-2 text-muted hover:text-[#073B32] dark:hover:text-[#F2F5F3] hover:bg-primary-light/70 rounded-xl transition-colors cursor-pointer"
                                aria-label="Edit expense"
                              >
                                <Edit className="h-4 w-4" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeletingExpense(expense)}
                                className="p-2 text-muted hover:text-danger hover:bg-danger-light rounded-xl transition-colors cursor-pointer"
                                aria-label="Delete expense"
                              >
                                <Trash2 className="h-4 w-4" aria-hidden="true" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Mobile Card Feed */}
              <div className="md:hidden divide-y divide-border/70">
                {paginatedExpenses.map((expense) => {
                  const cat = categoryMap.get(expense.categoryId);
                  return (
                    <div key={expense.id} className="p-4 space-y-2.5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className="h-10 w-10 rounded-xl flex items-center justify-center flex-shrink-0"
                            style={{
                              backgroundColor: `${cat?.color ?? "#64748b"}1a`,
                              color: cat?.color ?? "#64748b",
                            }}
                          >
                            <CategoryIcon name={cat?.icon} className="h-4 w-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-text truncate">{expense.description}</p>
                            <p className="text-xs text-muted truncate">
                              {cat?.name ?? "Other"} · {formatDisplayDate(expense.date)}
                            </p>
                          </div>
                        </div>
                        <span className="text-sm font-bold font-heading text-danger tabular-nums flex-shrink-0">
                          -{format(expense.amount)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between pt-1">
                        <Badge variant="default">{expense.paymentMethod}</Badge>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setViewingExpense(expense)}
                            className="p-1.5 text-muted hover:text-text rounded-lg"
                            aria-label="View expense details"
                          >
                            <Eye className="h-4 w-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingExpense(expense);
                              setFormOpen(true);
                            }}
                            className="p-1.5 text-muted hover:text-[#073B32] dark:hover:text-[#F2F5F3] rounded-lg"
                            aria-label="Edit expense"
                          >
                            <Edit className="h-4 w-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingExpense(expense)}
                            className="p-1.5 text-muted hover:text-danger rounded-lg"
                            aria-label="Delete expense"
                          >
                            <Trash2 className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <Pagination
                page={safePage}
                pageSize={PAGE_SIZE}
                totalItems={filteredExpenses.length}
                onPageChange={setPage}
              />
            </>
          )}
        </CardContent>
      </Card>

      <ExpenseFormDialog
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open);
          if (!open) setEditingExpense(null);
        }}
        categories={expenseCategories}
        initialExpense={editingExpense}
        onSubmit={handleSaveExpense}
      />

      <CategoryFormDialog
        open={categoryOpen}
        onOpenChange={setCategoryOpen}
        defaultType="expense"
        onSubmit={handleCreateCategory}
      />

      <Dialog
        open={Boolean(viewingExpense)}
        onOpenChange={(open) => !open && setViewingExpense(null)}
        title="Expense Details"
        maxWidthClass="max-w-md"
      >
        {viewingExpense && (
          <div className="space-y-4 text-sm">
            <div className="p-4 rounded-[14px] bg-surface-subtle border border-border flex items-center justify-between">
              <span className="text-muted font-medium">Amount</span>
              <span className="text-xl font-financial text-danger">
                -{format(viewingExpense.amount)}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3.5">
              <div>
                <p className="text-xs text-muted">Date</p>
                <p className="font-semibold text-text mt-0.5">{formatDisplayDate(viewingExpense.date)}</p>
              </div>
              <div>
                <p className="text-xs text-muted">Category</p>
                <p className="font-semibold text-text mt-0.5">
                  {categoryMap.get(viewingExpense.categoryId)?.name ?? "Other"}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted">Payment Method</p>
                <p className="font-semibold text-text mt-0.5">{viewingExpense.paymentMethod}</p>
              </div>
              <div>
                <p className="text-xs text-muted">Description</p>
                <p className="font-semibold text-text mt-0.5">{viewingExpense.description}</p>
              </div>
            </div>
            <div>
              <p className="text-xs text-muted">Notes</p>
              <p className="mt-1 text-text-secondary">
                {viewingExpense.notes || "No notes recorded."}
              </p>
            </div>
            <div className="flex justify-end gap-2.5 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  const target = viewingExpense;
                  setViewingExpense(null);
                  setEditingExpense(target);
                  setFormOpen(true);
                }}
              >
                Edit
              </Button>
              <Button type="button" onClick={() => setViewingExpense(null)}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Dialog>

      <AlertDialog
        open={Boolean(deletingExpense)}
        onOpenChange={(open) => !open && setDeletingExpense(null)}
        title="Delete Expense"
        description={
          deletingExpense
            ? `Remove "${deletingExpense.description}" (${format(deletingExpense.amount)})? This action cannot be undone.`
            : ""
        }
        confirmText="Delete Expense"
        variant="danger"
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
