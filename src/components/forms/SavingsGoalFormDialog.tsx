import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Dialog } from "../ui/Dialog";
import { Input } from "../ui/Input";
import { Button } from "../ui/Button";
import type { CreateSavingsGoalInput, SavingsGoal } from "../../types";
import { todayISO } from "../../utils/date";

const GOAL_COLORS = ["#073B32", "#79B85B", "#104C3E", "#E8B75D", "#E46F70", "#2563eb"];

const goalSchema = z.object({
  name: z.string().trim().min(2, "Goal name must be at least 2 characters"),
  targetAmount: z
    .number({ error: "Target amount must be a valid number" })
    .finite("Target amount must be a valid number")
    .positive("Target amount must be greater than zero"),
  currentAmount: z
    .number({ error: "Initial savings must be a valid number" })
    .finite("Initial savings must be a valid number")
    .min(0, "Initial savings cannot be negative")
    .optional(),
  targetDate: z.string().min(1, "Target date is required"),
  color: z.string().min(1),
});

type GoalFormValues = z.infer<typeof goalSchema>;

interface SavingsGoalFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialGoal?: SavingsGoal | null;
  onSubmit: (data: CreateSavingsGoalInput) => Promise<void>;
}

function SavingsGoalFormBody({
  initialGoal,
  onClose,
  onSubmit,
}: {
  initialGoal?: SavingsGoal | null;
  onClose: () => void;
  onSubmit: (data: CreateSavingsGoalInput) => Promise<void>;
}) {
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<GoalFormValues>({
    resolver: zodResolver(goalSchema),
    defaultValues: initialGoal
      ? {
          name: initialGoal.name,
          targetAmount: initialGoal.targetAmount,
          currentAmount: initialGoal.currentAmount,
          targetDate: initialGoal.targetDate,
          color: initialGoal.color,
        }
      : {
          name: "",
          targetAmount: undefined,
          currentAmount: 0,
          targetDate: todayISO(),
          color: GOAL_COLORS[0],
        },
  });

  const selectedColor = useWatch({ control, name: "color" });

  const handleFormSubmit = async (values: GoalFormValues) => {
    setSubmitting(true);
    setFormError("");
    try {
      await onSubmit({
        name: values.name,
        targetAmount: values.targetAmount,
        currentAmount: initialGoal ? undefined : values.currentAmount ?? 0,
        targetDate: values.targetDate,
        color: values.color,
        icon: initialGoal?.icon ?? "Target",
      });
      onClose();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Failed to save goal.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
      {formError && (
        <div className="p-3 rounded-lg bg-danger-light text-danger text-sm" role="alert">
          {formError}
        </div>
      )}
      <Input
        label="Goal Name"
        placeholder="e.g. Emergency Fund"
        error={errors.name?.message}
        {...register("name")}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Target Amount"
          type="number"
          step="0.01"
          min="0.01"
          placeholder="0.00"
          error={errors.targetAmount?.message}
          {...register("targetAmount", { valueAsNumber: true })}
        />
        {!initialGoal ? (
          <Input
            label="Starting Savings"
            type="number"
            step="0.01"
            min="0"
            placeholder="0.00"
            error={errors.currentAmount?.message}
            {...register("currentAmount", { valueAsNumber: true })}
          />
        ) : (
          <Input
            label="Target Date"
            type="date"
            error={errors.targetDate?.message}
            {...register("targetDate")}
          />
        )}
      </div>
      {!initialGoal && (
        <Input
          label="Target Date"
          type="date"
          error={errors.targetDate?.message}
          {...register("targetDate")}
        />
      )}
      <div>
        <p className="text-sm font-medium text-text-secondary mb-2">Accent Color</p>
        <div className="flex gap-2.5">
          {GOAL_COLORS.map((color) => (
            <button
              key={color}
              type="button"
              onClick={() => setValue("color", color)}
              className={`h-8 w-8 rounded-full border transition-transform ${
                selectedColor === color ? "ring-2 ring-primary ring-offset-2 scale-105" : ""
              }`}
              style={{ backgroundColor: color }}
              aria-label={`Select color ${color}`}
            />
          ))}
        </div>
      </div>
      <div className="flex justify-end gap-3 pt-2">
        <Button
          type="button"
          variant="secondary"
          onClick={onClose}
          disabled={submitting}
        >
          Cancel
        </Button>
        <Button type="submit" isLoading={submitting}>
          {initialGoal ? "Save Changes" : "Create Goal"}
        </Button>
      </div>
    </form>
  );
}

export function SavingsGoalFormDialog({
  open,
  onOpenChange,
  initialGoal,
  onSubmit,
}: SavingsGoalFormDialogProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={initialGoal ? "Edit Savings Goal" : "New Savings Goal"}
      description="Set a financial target and track your progress"
    >
      {open && (
        <SavingsGoalFormBody
          key={initialGoal?.id ?? "new"}
          initialGoal={initialGoal}
          onClose={() => onOpenChange(false)}
          onSubmit={onSubmit}
        />
      )}
    </Dialog>
  );
}
