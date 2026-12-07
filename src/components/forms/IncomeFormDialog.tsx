import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Dialog } from "../ui/Dialog";
import { Input } from "../ui/Input";
import { Select } from "../ui/Select";
import { Button } from "../ui/Button";
import type { Category, CreateIncomeInput, Income } from "../../types";
import { todayISO } from "../../utils/date";

const incomeSchema = z.object({
  date: z.string().min(1, "Date is required"),
  categoryId: z.string().min(1, "Income source is required"),
  description: z.string().trim().min(2, "Description must be at least 2 characters"),
  amount: z
    .number({ error: "Amount must be a valid number" })
    .finite("Amount must be a valid number")
    .positive("Amount must be greater than zero"),
  notes: z.string().max(500, "Notes cannot exceed 500 characters").optional(),
});

type IncomeFormValues = z.infer<typeof incomeSchema>;

interface IncomeFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categories: Category[];
  initialIncome?: Income | null;
  onSubmit: (data: CreateIncomeInput) => Promise<void>;
}

function IncomeFormBody({
  categories,
  initialIncome,
  onClose,
  onSubmit,
}: {
  categories: Category[];
  initialIncome?: Income | null;
  onClose: () => void;
  onSubmit: (data: CreateIncomeInput) => Promise<void>;
}) {
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<IncomeFormValues>({
    resolver: zodResolver(incomeSchema),
    defaultValues: initialIncome
      ? {
          date: initialIncome.date,
          categoryId: initialIncome.categoryId,
          description: initialIncome.description,
          amount: initialIncome.amount,
          notes: initialIncome.notes,
        }
      : {
          date: todayISO(),
          categoryId: categories[0]?.id ?? "",
          description: "",
          amount: undefined,
          notes: "",
        },
  });

  const sourceOptions = categories.map((c) => ({ value: c.id, label: c.name }));

  const handleFormSubmit = async (values: IncomeFormValues) => {
    setSubmitting(true);
    setFormError("");
    try {
      await onSubmit({
        date: values.date,
        categoryId: values.categoryId,
        description: values.description,
        amount: values.amount,
        notes: values.notes ?? "",
      });
      onClose();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Failed to save income entry.");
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
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Date"
          type="date"
          error={errors.date?.message}
          {...register("date")}
        />
        <Select
          label="Income Source"
          options={sourceOptions}
          placeholder="Select source"
          error={errors.categoryId?.message}
          {...register("categoryId")}
        />
      </div>
      <Input
        label="Description"
        placeholder="e.g. Monthly salary"
        error={errors.description?.message}
        {...register("description")}
      />
      <Input
        label="Amount"
        type="number"
        step="0.01"
        min="0.01"
        placeholder="0.00"
        error={errors.amount?.message}
        {...register("amount", { valueAsNumber: true })}
      />
      <div>
        <label htmlFor="income-notes" className="block text-sm font-medium text-text-secondary mb-1">
          Notes (Optional)
        </label>
        <textarea
          id="income-notes"
          rows={2}
          placeholder="Invoice number, payer details, or notes..."
          className="w-full rounded-[11px] border border-border bg-surface text-text px-3.5 py-2.5 text-sm placeholder:text-muted focus:border-primary dark:focus:border-accent focus:outline-none focus:ring-2 focus:ring-primary/15"
          {...register("notes")}
        />
        {errors.notes && (
          <p className="mt-1 text-sm text-danger" role="alert">
            {errors.notes.message}
          </p>
        )}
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
          {initialIncome ? "Save Changes" : "Add Income"}
        </Button>
      </div>
    </form>
  );
}

export function IncomeFormDialog({
  open,
  onOpenChange,
  categories,
  initialIncome,
  onSubmit,
}: IncomeFormDialogProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={initialIncome ? "Edit Income" : "Add Income"}
      description={initialIncome ? "Update income entry" : "Record a new income transaction"}
    >
      {open && (
        <IncomeFormBody
          key={initialIncome?.id ?? "new"}
          categories={categories}
          initialIncome={initialIncome}
          onClose={() => onOpenChange(false)}
          onSubmit={onSubmit}
        />
      )}
    </Dialog>
  );
}
