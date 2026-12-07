import { useMemo, useState } from "react";
import { Card, CardContent } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Badge } from "../../components/ui/Badge";
import { AlertDialog } from "../../components/ui/Dialog";
import { EmptyState } from "../../components/ui/EmptyState";
import { StatCard } from "../../components/ui/StatCard";
import { ProgressBar } from "../../components/ui/ProgressBar";
import { CategoryIcon } from "../../components/ui/CategoryIcon";
import { Skeleton } from "../../components/ui/Skeleton";
import { SavingsGoalFormDialog } from "../../components/forms/SavingsGoalFormDialog";
import { ContributionDialog } from "../../components/forms/ContributionDialog";
import { useCurrency, useFinance } from "../../hooks/useAppHooks";
import { toast } from "../../components/ui/toastStore";
import { daysUntil, formatDisplayDate } from "../../utils/date";
import { roundToOneDecimal, sumAmounts, toCents } from "../../utils/finance";
import type { CreateContributionInput, CreateSavingsGoalInput, SavingsGoal } from "../../types";
import {
  Plus,
  CheckCircle,
  Clock,
  Target,
  PiggyBank,
  Edit,
  Trash2,
  Coins,
} from "lucide-react";

export function SavingsPage() {
  const { format } = useCurrency();
  const {
    savingsGoals,
    savingsContributions,
    isLoading,
    createSavingsGoal,
    updateSavingsGoal,
    deleteSavingsGoal,
    addContribution,
    deleteContribution,
  } = useFinance();

  const [goalFormOpen, setGoalFormOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<SavingsGoal | null>(null);
  const [contribGoalId, setContribGoalId] = useState<string | null>(null);
  const [deletingGoal, setDeletingGoal] = useState<SavingsGoal | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const activeContribGoal = useMemo(
    () => savingsGoals.find((g) => g.id === contribGoalId) ?? null,
    [savingsGoals, contribGoalId]
  );

  const stats = useMemo(() => {
    const totalSaved = sumAmounts(savingsGoals.map((g) => g.currentAmount));
    const totalTarget = sumAmounts(savingsGoals.map((g) => g.targetAmount));
    const completedCount = savingsGoals.filter(
      (g) => g.status === "completed" || g.currentAmount >= g.targetAmount
    ).length;
    const overallPct =
      toCents(totalTarget) > 0
        ? roundToOneDecimal((toCents(totalSaved) / toCents(totalTarget)) * 100)
        : 0;
    return { totalSaved, totalTarget, completedCount, overallPct };
  }, [savingsGoals]);

  const handleSaveGoal = async (data: CreateSavingsGoalInput) => {
    if (editingGoal) {
      await updateSavingsGoal(editingGoal.id, data);
      toast.success("Goal updated", "Your savings target has been updated.");
    } else {
      await createSavingsGoal(data);
      toast.success("Goal created", "Savings goal added successfully.");
    }
    setEditingGoal(null);
  };

  const handleAddContribution = async (data: CreateContributionInput) => {
    await addContribution(data);
    toast.success("Contribution recorded", "Savings progress updated.");
  };

  const handleDeleteContribution = async (id: string) => {
    await deleteContribution(id);
    toast.success("Contribution removed", "Goal balance adjusted.");
  };

  const handleConfirmDelete = async () => {
    if (!deletingGoal) return;
    setIsDeleting(true);
    try {
      await deleteSavingsGoal(deletingGoal.id);
      toast.success("Goal deleted", "Savings goal and its contributions were removed.");
      setDeletingGoal(null);
    } catch (err) {
      toast.error("Delete failed", err instanceof Error ? err.message : "Could not delete goal.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-text font-heading">Savings Goals</h2>
          <p className="text-sm text-muted mt-0.5">Plan financial milestones and track contributions</p>
        </div>
        <Button
          type="button"
          variant="primary"
          onClick={() => {
            setEditingGoal(null);
            setGoalFormOpen(true);
          }}
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Goal
        </Button>
      </div>

      {/* Summary Cards */}
      {savingsGoals.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard
            variant="featured"
            label="Total Saved"
            value={format(stats.totalSaved)}
            sublabel={`of ${format(stats.totalTarget)} combined target`}
            icon={<PiggyBank className="h-5 w-5" aria-hidden="true" />}
          />
          <StatCard
            label="Overall Progress"
            value={`${stats.overallPct.toFixed(1)}%`}
            sublabel="Across all active & completed goals"
            icon={<Target className="h-5 w-5" aria-hidden="true" />}
            iconContainerClassName="bg-primary-light text-[#073B32] dark:text-[#F2F5F3]"
          />
          <StatCard
            label="Completed Goals"
            value={`${stats.completedCount} / ${savingsGoals.length}`}
            sublabel="Targets achieved"
            icon={<CheckCircle className="h-5 w-5" aria-hidden="true" />}
            iconContainerClassName="bg-success-light text-success"
          />
        </div>
      )}

      {/* Goals Grid */}
      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <Skeleton key={n} className="h-64" />
          ))}
        </div>
      ) : savingsGoals.length === 0 ? (
        <Card>
          <EmptyState
            icon={<PiggyBank className="h-6 w-6" aria-hidden="true" />}
            title="No savings goals yet"
            description="Create a goal for your emergency fund, upcoming trip, or major purchase."
            action={
              <Button type="button" onClick={() => setGoalFormOpen(true)}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                Create Savings Goal
              </Button>
            }
          />
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {savingsGoals.map((goal) => {
            const pct =
              goal.targetAmount > 0
                ? roundToOneDecimal((toCents(goal.currentAmount) / toCents(goal.targetAmount)) * 100)
                : 0;
            const isComplete = goal.status === "completed" || pct >= 100;
            const daysLeft = daysUntil(goal.targetDate);
            const remaining = Math.max(0, goal.targetAmount - goal.currentAmount);

            return (
              <Card key={goal.id} hoverable className="flex flex-col">
                <CardContent className="p-5 sm:p-6 flex-1 flex flex-col">
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div
                      className="h-10 w-10 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{ backgroundColor: `${goal.color}1a`, color: goal.color }}
                    >
                      <CategoryIcon name={goal.icon || "Target"} className="h-5 w-5" />
                    </div>
                    <Badge variant={isComplete ? "success" : daysLeft < 0 ? "warning" : "lime"}>
                      {isComplete ? "Completed" : daysLeft < 0 ? "Past Target Date" : "In Progress"}
                    </Badge>
                  </div>

                  <h3 className="font-semibold text-text font-heading text-base mb-3.5">{goal.name}</h3>

                  <div className="space-y-2 text-sm mb-4">
                    <div className="flex justify-between">
                      <span className="text-muted">Saved</span>
                      <span className="font-bold font-heading text-text tabular-nums">{format(goal.currentAmount)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted">Target</span>
                      <span className="font-semibold text-text-secondary tabular-nums">{format(goal.targetAmount)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted">Remaining</span>
                      <span className="font-semibold text-text-secondary tabular-nums">{format(remaining)}</span>
                    </div>
                  </div>

                  <ProgressBar
                    value={pct}
                    heightClass="h-2.5"
                    tone={isComplete ? "forest" : "lime"}
                    className="mb-2.5"
                  />

                  <div className="flex items-center justify-between text-xs text-muted mb-5">
                    <span className="tabular-nums font-semibold text-text-secondary">
                      {Math.min(pct, 100).toFixed(1)}% complete
                    </span>
                    <span className="flex items-center gap-1">
                      {isComplete ? (
                        <>
                          <CheckCircle className="h-3.5 w-3.5 text-success" aria-hidden="true" />
                          Achieved
                        </>
                      ) : (
                        <>
                          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                          {daysLeft >= 0 ? `${daysLeft}d left` : formatDisplayDate(goal.targetDate)}
                        </>
                      )}
                    </span>
                  </div>

                  <div className="mt-auto pt-3.5 border-t border-border/80 flex items-center justify-between gap-2">
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => setContribGoalId(goal.id)}
                    >
                      <Coins className="h-3.5 w-3.5" aria-hidden="true" />
                      Contribute
                    </Button>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingGoal(goal);
                          setGoalFormOpen(true);
                        }}
                        className="p-1.5 text-muted hover:text-[#073B32] dark:hover:text-[#F2F5F3] hover:bg-primary-light/70 rounded-xl transition-colors cursor-pointer"
                        aria-label="Edit goal"
                      >
                        <Edit className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingGoal(goal)}
                        className="p-1.5 text-muted hover:text-danger hover:bg-danger-light rounded-xl transition-colors cursor-pointer"
                        aria-label="Delete goal"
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

      <SavingsGoalFormDialog
        open={goalFormOpen}
        onOpenChange={(open) => {
          setGoalFormOpen(open);
          if (!open) setEditingGoal(null);
        }}
        initialGoal={editingGoal}
        onSubmit={handleSaveGoal}
      />

      <ContributionDialog
        open={Boolean(activeContribGoal)}
        onOpenChange={(open) => !open && setContribGoalId(null)}
        goal={activeContribGoal}
        contributions={savingsContributions}
        onAddContribution={handleAddContribution}
        onDeleteContribution={handleDeleteContribution}
      />

      <AlertDialog
        open={Boolean(deletingGoal)}
        onOpenChange={(open) => !open && setDeletingGoal(null)}
        title="Delete Savings Goal"
        description={
          deletingGoal
            ? `Delete "${deletingGoal.name}" and its contribution history?`
            : ""
        }
        confirmText="Delete Goal"
        variant="danger"
        isLoading={isDeleting}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
