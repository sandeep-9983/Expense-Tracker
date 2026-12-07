import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Trash2 } from "lucide-react";
import { Dialog } from "../ui/Dialog";
import { Input } from "../ui/Input";
import { Button } from "../ui/Button";
import type { CreateContributionInput, SavingsContribution, SavingsGoal } from "../../types";
import { formatDisplayDate, todayISO } from "../../utils/date";
import { useCurrency } from "../../hooks/useAppHooks";

const contributionSchema = z.object({
  amount: z
    .number({ error: "Contribution must be a valid number" })
    .finite("Contribution must be a valid number")
    .positive("Contribution must be greater than zero"),
  date: z.string().min(1, "Date is required"),
  notes: z.string().max(300).optional(),
});

type ContributionFormValues = z.infer<typeof contributionSchema>;

interface ContributionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  goal: SavingsGoal | null;
  contributions: SavingsContribution[];
  onAddContribution: (data: CreateContributionInput) => Promise<void>;
  onDeleteContribution: (id: string) => Promise<void>;
}

function ContributionDialogBody({
  goal,
  contributions,
  onAddContribution,
  onDeleteContribution,
}: {
  goal: SavingsGoal;
  contributions: SavingsContribution[];
  onAddContribution: (data: CreateContributionInput) => Promise<void>;
  onDeleteContribution: (id: string) => Promise<void>;
}) {
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const { format } = useCurrency();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ContributionFormValues>({
    resolver: zodResolver(contributionSchema),
    defaultValues: {
      amount: undefined,
      date: todayISO(),
      notes: "",
    },
  });

  const goalContributions = contributions.filter((c) => c.goalId === goal.id);

  const handleFormSubmit = async (values: ContributionFormValues) => {
    setSubmitting(true);
    setFormError("");
    try {
      await onAddContribution({
        goalId: goal.id,
        amount: values.amount,
        date: values.date,
        notes: values.notes ?? "",
      });
      reset({ amount: undefined, date: todayISO(), notes: "" });
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Failed to record contribution.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4 p-4 rounded-xl bg-surface-subtle border border-border">
        {formError && (
          <div className="p-3 rounded-lg bg-danger-light text-danger text-sm" role="alert">
            {formError}
          </div>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Contribution Amount"
            type="number"
            step="0.01"
            min="0.01"
            placeholder="0.00"
            error={errors.amount?.message}
            {...register("amount", { valueAsNumber: true })}
          />
          <Input
            label="Date"
            type="date"
            error={errors.date?.message}
            {...register("date")}
          />
        </div>
        <Input
          label="Notes (Optional)"
          placeholder="e.g. Monthly transfer"
          error={errors.notes?.message}
          {...register("notes")}
        />
        <div className="flex justify-end">
          <Button type="submit" isLoading={submitting}>
            Add Contribution
          </Button>
        </div>
      </form>

      <div>
        <h4 className="text-sm font-semibold text-text mb-3">Contribution History</h4>
        {goalContributions.length === 0 ? (
          <p className="text-sm text-muted py-4 text-center border border-dashed border-border rounded-lg">
            No contributions recorded yet.
          </p>
        ) : (
          <div className="max-h-56 overflow-y-auto divide-y divide-border border border-border rounded-lg">
            {goalContributions.map((item) => (
              <div key={item.id} className="flex items-center justify-between px-4 py-3 text-sm">
                <div className="min-w-0">
                  <p className="font-medium text-text tabular-nums">{format(item.amount)}</p>
                  <p className="text-xs text-muted truncate">
                    {formatDisplayDate(item.date)}
                    {item.notes ? ` · ${item.notes}` : ""}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void onDeleteContribution(item.id)}
                  className="p-1.5 text-muted hover:text-danger hover:bg-danger-light rounded-lg"
                  aria-label="Remove contribution"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function ContributionDialog({
  open,
  onOpenChange,
  goal,
  contributions,
  onAddContribution,
  onDeleteContribution,
}: ContributionDialogProps) {
  const { format } = useCurrency();

  if (!goal) return null;

  const remaining = Math.max(0, goal.targetAmount - goal.currentAmount);

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={`Contributions — ${goal.name}`}
      description={`Saved ${format(goal.currentAmount)} of ${format(goal.targetAmount)} (${format(remaining)} remaining)`}
      maxWidthClass="max-w-xl"
    >
      {open && (
        <ContributionDialogBody
          key={goal.id}
          goal={goal}
          contributions={contributions}
          onAddContribution={onAddContribution}
          onDeleteContribution={onDeleteContribution}
        />
      )}
    </Dialog>
  );
}
