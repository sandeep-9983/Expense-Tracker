import { useMemo, useState } from "react";
import { Card, CardContent } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Select, type SelectOption } from "../../components/ui/Select";
import { StatCard } from "../../components/ui/StatCard";
import { AlertDialog, Dialog } from "../../components/ui/Dialog";
import { EmptyState } from "../../components/ui/EmptyState";
import { Pagination } from "../../components/ui/Pagination";
import { CategoryIcon } from "../../components/ui/CategoryIcon";
import { Skeleton } from "../../components/ui/Skeleton";
import { IncomeFormDialog } from "../../components/forms/IncomeFormDialog";
import { CategoryFormDialog } from "../../components/forms/CategoryFormDialog";
import { useCurrency, useFinance } from "../../hooks/useAppHooks";
import { toast } from "../../components/ui/toastStore";
import { formatDisplayDate, getCurrentMonthStart, isDateInRange, toYearMonth } from "../../utils/date";
import { sumAmounts } from "../../utils/finance";
import type { CreateCategoryInput, CreateIncomeInput, Income } from "../../types";
import { Plus, Search, RotateCcw, Edit, Trash2, Eye, Wallet, Tag, TrendingUp, Calendar } from "lucide-react";

type SortOption = "date_desc" | "date_asc" | "amount_desc" | "amount_asc" | "desc_asc";
const PAGE_SIZE = 10;

export function IncomePage() {
  const { format } = useCurrency();
  const {
    incomeCategories,
    income,
    isLoading,
    createIncome,
    updateIncome,
    deleteIncome,
    createCategory,
  } = useFinance();

  const [formOpen, setFormOpen] = useState(false);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [editingIncome, setEditingIncome] = useState<Income | null>(null);
  const [viewingIncome, setViewingIncome] = useState<Income | null>(null);
  const [deletingIncome, setDeletingIncome] = useState<Income | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [search, setSearch] = useState("");
  const [sourceFilter, setSourceFilter] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("date_desc");
  const [page, setPage] = useState(1);

  const sourceMap = useMemo(
    () => new Map(incomeCategories.map((c) => [c.id, c])),
    [incomeCategories]
  );

  const sourceOptions: SelectOption[] = useMemo(
    () => [
      { value: "", label: "All Sources" },
      ...incomeCategories.map((c) => ({ value: c.id, label: c.name })),
    ],
    [incomeCategories]
  );

  const sortOptions: SelectOption[] = [
    { value: "date_desc", label: "Newest First" },
    { value: "date_asc", label: "Oldest First" },
    { value: "amount_desc", label: "Amount: High to Low" },
    { value: "amount_asc", label: "Amount: Low to High" },
    { value: "desc_asc", label: "Description: A–Z" },
  ];

  const filteredIncome = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = income.filter((item) => {
      const sourceName = sourceMap.get(item.categoryId)?.name ?? "";
      const matchesSearch =
        !q ||
        item.description.toLowerCase().includes(q) ||
        item.notes.toLowerCase().includes(q) ||
        sourceName.toLowerCase().includes(q);
      const matchesSource = !sourceFilter || item.categoryId === sourceFilter;
      const matchesDate = isDateInRange(item.date, dateFrom || undefined, dateTo || undefined);
      return matchesSearch && matchesSource && matchesDate;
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
  }, [income, sourceMap, search, sourceFilter, dateFrom, dateTo, sortBy]);

  const totalFilteredAmount = useMemo(
    () => sumAmounts(filteredIncome.map((i) => i.amount)),
    [filteredIncome]
  );

  const currentMonthTotal = useMemo(() => {
    const ym = toYearMonth(getCurrentMonthStart());
    return sumAmounts(income.filter((i) => toYearMonth(i.date) === ym).map((i) => i.amount));
  }, [income]);

  const totalPages = Math.max(1, Math.ceil(filteredIncome.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedIncome = filteredIncome.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const resetFilters = () => {
    setSearch("");
    setSourceFilter("");
    setDateFrom("");
    setDateTo("");
    setSortBy("date_desc");
    setPage(1);
  };

  const handleSaveIncome = async (data: CreateIncomeInput) => {
    if (editingIncome) {
      await updateIncome(editingIncome.id, data);
      toast.success("Income updated", "Changes have been saved.");
    } else {
      await createIncome(data);
      toast.success("Income added", "Income has been recorded.");
    }
    setEditingIncome(null);
  };

  const handleConfirmDelete = async () => {
    if (!deletingIncome) return;
    setIsDeleting(true);
    try {
      await deleteIncome(deletingIncome.id);
      toast.success("Income deleted", "Income entry has been removed.");
      setDeletingIncome(null);
    } catch (err) {
      toast.error("Delete failed", err instanceof Error ? err.message : "Could not delete entry.");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleCreateSource = async (input: CreateCategoryInput) => {
    await createCategory(input);
    toast.success("Income source created", `"${input.name}" is now available.`);
  };

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-text font-heading">Income</h2>
          <p className="text-sm text-muted mt-0.5">
            {filteredIncome.length} entries · Total{" "}
            <span className="font-semibold text-success tabular-nums">{format(totalFilteredAmount)}</span>
          </p>
        </div>
        <div className="flex items-center gap-2.5 flex-wrap">
          <Button type="button" variant="outline" onClick={() => setCategoryOpen(true)}>
            <Tag className="h-4 w-4" aria-hidden="true" />
            New Source
          </Button>
          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              setEditingIncome(null);
              setFormOpen(true);
            }}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add Income
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Total Income (Filtered)"
          value={format(totalFilteredAmount)}
          sublabel={`${filteredIncome.length} entries shown`}
          icon={<TrendingUp className="h-5 w-5" aria-hidden="true" />}
          iconContainerClassName="bg-success-light text-success"
        />
        <StatCard
          label="Monthly Income"
          value={format(currentMonthTotal)}
          sublabel="Earned this month"
          icon={<Calendar className="h-5 w-5" aria-hidden="true" />}
          iconContainerClassName="bg-primary-light text-[#073B32] dark:text-[#F2F5F3]"
        />
        <StatCard
          label="Income Sources"
          value={`${incomeCategories.length}`}
          sublabel="Active earnings categories"
          icon={<Wallet className="h-5 w-5" aria-hidden="true" />}
          iconContainerClassName="bg-surface-subtle text-text-secondary"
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
                placeholder="Search description, source, notes..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="pl-10 h-10"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:flex lg:items-center gap-3">
              <Select
                aria-label="Filter by income source"
                options={sourceOptions}
                value={sourceFilter}
                onChange={(e) => {
                  setSourceFilter(e.target.value);
                  setPage(1);
                }}
                className="h-10 py-2 lg:w-44"
              />
              <Select
                aria-label="Sort income"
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
              <label htmlFor="inc-date-from" className="text-xs font-medium text-muted">
                From
              </label>
              <input
                id="inc-date-from"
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
              <label htmlFor="inc-date-to" className="text-xs font-medium text-muted">
                To
              </label>
              <input
                id="inc-date-to"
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

      {/* Income History Table / Mobile Cards */}
      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6 space-y-3">
              {[1, 2, 3].map((n) => (
                <Skeleton key={n} className="h-14" />
              ))}
            </div>
          ) : filteredIncome.length === 0 ? (
            <EmptyState
              icon={<Wallet className="h-6 w-6" aria-hidden="true" />}
              title="No income entries match your filters"
              description={
                income.length === 0
                  ? "Record your salary, freelance invoices, or investment income."
                  : "Try clearing or adjusting your search and date filters."
              }
              action={
                income.length === 0 ? (
                  <Button type="button" variant="secondary" onClick={() => setFormOpen(true)}>
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Add Income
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
                        Source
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
                    {paginatedIncome.map((item) => {
                      const src = sourceMap.get(item.categoryId);
                      return (
                        <tr key={item.id} className="hover:bg-surface-subtle/50 transition-colors">
                          <td className="px-6 py-4 whitespace-nowrap text-text-secondary tabular-nums">
                            {formatDisplayDate(item.date)}
                          </td>
                          <td className="px-6 py-4">
                            <p className="font-semibold text-text">{item.description}</p>
                            {item.notes && (
                              <p className="text-xs text-muted truncate max-w-xs">{item.notes}</p>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold bg-primary-light text-[#073B32] dark:text-[#F2F5F3]">
                              <CategoryIcon name={src?.icon} className="h-3.5 w-3.5" />
                              {src?.name ?? "Other Income"}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right font-bold font-heading text-success tabular-nums">
                            +{format(item.amount)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right">
                            <div className="flex items-center justify-end gap-1">
                              <button
                                type="button"
                                onClick={() => setViewingIncome(item)}
                                className="p-2 text-muted hover:text-text hover:bg-surface-subtle rounded-xl transition-colors cursor-pointer"
                                aria-label="View income details"
                              >
                                <Eye className="h-4 w-4" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingIncome(item);
                                  setFormOpen(true);
                                }}
                                className="p-2 text-muted hover:text-[#073B32] dark:hover:text-[#F2F5F3] hover:bg-primary-light/70 rounded-xl transition-colors cursor-pointer"
                                aria-label="Edit income"
                              >
                                <Edit className="h-4 w-4" aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeletingIncome(item)}
                                className="p-2 text-muted hover:text-danger hover:bg-danger-light rounded-xl transition-colors cursor-pointer"
                                aria-label="Delete income"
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
                {paginatedIncome.map((item) => {
                  const src = sourceMap.get(item.categoryId);
                  return (
                    <div key={item.id} className="p-4 space-y-2.5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="h-10 w-10 rounded-xl bg-primary-light text-[#073B32] dark:text-[#F2F5F3] flex items-center justify-center flex-shrink-0">
                            <CategoryIcon name={src?.icon} className="h-4 w-4" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-text truncate">{item.description}</p>
                            <p className="text-xs text-muted truncate">
                              {src?.name ?? "Other Income"} · {formatDisplayDate(item.date)}
                            </p>
                          </div>
                        </div>
                        <span className="text-sm font-bold font-heading text-success tabular-nums flex-shrink-0">
                          +{format(item.amount)}
                        </span>
                      </div>
                      <div className="flex justify-end gap-1 pt-1">
                        <button
                          type="button"
                          onClick={() => setViewingIncome(item)}
                          className="p-1.5 text-muted hover:text-text rounded-lg"
                          aria-label="View income details"
                        >
                          <Eye className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingIncome(item);
                            setFormOpen(true);
                          }}
                          className="p-1.5 text-muted hover:text-[#073B32] dark:hover:text-[#F2F5F3] rounded-lg"
                          aria-label="Edit income"
                        >
                          <Edit className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingIncome(item)}
                          className="p-1.5 text-muted hover:text-danger rounded-lg"
                          aria-label="Delete income"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <Pagination
                page={safePage}
                pageSize={PAGE_SIZE}
                totalItems={filteredIncome.length}
                onPageChange={setPage}
              />
            </>
          )}
        </CardContent>
      </Card>

      <IncomeFormDialog
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open);
          if (!open) setEditingIncome(null);
        }}
        categories={incomeCategories}
        initialIncome={editingIncome}
        onSubmit={handleSaveIncome}
      />

      <CategoryFormDialog
        open={categoryOpen}
        onOpenChange={setCategoryOpen}
        defaultType="income"
        onSubmit={handleCreateSource}
      />

      <Dialog
        open={Boolean(viewingIncome)}
        onOpenChange={(open) => !open && setViewingIncome(null)}
        title="Income Details"
        maxWidthClass="max-w-md"
      >
        {viewingIncome && (
          <div className="space-y-4 text-sm">
            <div className="p-4 rounded-[14px] bg-surface-subtle border border-border flex items-center justify-between">
              <span className="text-muted font-medium">Amount</span>
              <span className="text-xl font-financial text-success">
                +{format(viewingIncome.amount)}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3.5">
              <div>
                <p className="text-xs text-muted">Date</p>
                <p className="font-semibold text-text mt-0.5">{formatDisplayDate(viewingIncome.date)}</p>
              </div>
              <div>
                <p className="text-xs text-muted">Source</p>
                <p className="font-semibold text-text mt-0.5">
                  {sourceMap.get(viewingIncome.categoryId)?.name ?? "Other Income"}
                </p>
              </div>
              <div className="col-span-2">
                <p className="text-xs text-muted">Description</p>
                <p className="font-semibold text-text mt-0.5">{viewingIncome.description}</p>
              </div>
            </div>
            <div>
              <p className="text-xs text-muted">Notes</p>
              <p className="mt-1 text-text-secondary">
                {viewingIncome.notes || "No notes recorded."}
              </p>
            </div>
            <div className="flex justify-end gap-2.5 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  const target = viewingIncome;
                  setViewingIncome(null);
                  setEditingIncome(target);
                  setFormOpen(true);
                }}
              >
                Edit
              </Button>
              <Button type="button" onClick={() => setViewingIncome(null)}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Dialog>

      <AlertDialog
        open={Boolean(deletingIncome)}
        onOpenChange={(open) => !open && setDeletingIncome(null)}
        title="Delete Income Entry"
        description={
          deletingIncome
            ? `Remove "${deletingIncome.description}" (${format(deletingIncome.amount)})? This action cannot be undone.`
            : ""
        }
        confirmText="Delete Entry"
        variant="danger"
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
