import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Dialog } from "../ui/Dialog";
import { Input } from "../ui/Input";
import { Select } from "../ui/Select";
import { Button } from "../ui/Button";
import type { Budget, Category, CreateBudgetInput } from "../../types";
import { toMonthStart } from "../../utils/date";

const budgetSchema = z.object({
  categoryId: z.string().min(1, "Category is required"),
  month: z.string().regex(/^\d{4}-\d{2}$/, "Select a valid month"),
  amount: z
    .number({ error: "Budget limit must be a valid number" })
    .finite("Budget limit must be a valid number")
    .positive("Budget limit must be greater than zero"),
});

type BudgetFormValues = z.infer<typeof budgetSchema>;

interface BudgetFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categories: Category[];
  defaultMonth: string; // YYYY-MM-01
  initialBudget?: Budget | null;
  onSubmit: (data: CreateBudgetInput) => Promise<void>;
}

function BudgetFormBody({
  categories,
  defaultMonth,
  initialBudget,
  onClose,
  onSubmit,
}: {
  categories: Category[];
  defaultMonth: string;
  initialBudget?: Budget | null;
  onClose: () => void;
  onSubmit: (data: CreateBudgetInput) => Promise<void>;
}) {
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<BudgetFormValues>({
    resolver: zodResolver(budgetSchema),
    defaultValues: initialBudget
      ? {
          categoryId: initialBudget.categoryId,
          month: initialBudget.month.slice(0, 7),
          amount: initialBudget.amount,
        }
      : {
          categoryId: categories[0]?.id ?? "",
          month: defaultMonth.slice(0, 7),
          amount: undefined,
        },
  });

  const categoryOptions = categories.map((c) => ({ value: c.id, label: c.name }));

  const handleFormSubmit = async (values: BudgetFormValues) => {
    setSubmitting(true);
    setFormError("");
    try {
      await onSubmit({
        categoryId: values.categoryId,
        month: toMonthStart(values.month),
        amount: values.amount,
      });
      onClose();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Failed to save budget.");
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
      <Select
        label="Expense Category"
        options={categoryOptions}
        placeholder="Select category"
        error={errors.categoryId?.message}
        {...register("categoryId")}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Month"
          type="month"
          error={errors.month?.message}
          {...register("month")}
        />
        <Input
          label="Monthly Limit"
          type="number"
          step="0.01"
          min="0.01"
          placeholder="0.00"
          error={errors.amount?.message}
          {...register("amount", { valueAsNumber: true })}
        />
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
          {initialBudget ? "Save Changes" : "Create Budget"}
        </Button>
      </div>
    </form>
  );
}

export function BudgetFormDialog({
  open,
  onOpenChange,
  categories,
  defaultMonth,
  initialBudget,
  onSubmit,
}: BudgetFormDialogProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={initialBudget ? "Edit Budget" : "Create Monthly Budget"}
      description={
        initialBudget
          ? "Adjust monthly spending limit for this category"
          : "Set a monthly spending limit for an expense category"
      }
    >
      {open && (
        <BudgetFormBody
          key={initialBudget?.id ?? `new-${defaultMonth}`}
          categories={categories}
          defaultMonth={defaultMonth}
          initialBudget={initialBudget}
          onClose={() => onOpenChange(false)}
          onSubmit={onSubmit}
        />
      )}
    </Dialog>
  );
}
