import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Dialog } from "../ui/Dialog";
import { Input } from "../ui/Input";
import { Select } from "../ui/Select";
import { Button } from "../ui/Button";
import {
  PAYMENT_METHODS,
  type Category,
  type CreateExpenseInput,
  type Expense,
  type PaymentMethod,
} from "../../types";
import { todayISO } from "../../utils/date";

const expenseSchema = z.object({
  date: z.string().min(1, "Date is required"),
  categoryId: z.string().min(1, "Category is required"),
  description: z.string().trim().min(2, "Description must be at least 2 characters"),
  amount: z
    .number({ error: "Amount must be a valid number" })
    .finite("Amount must be a valid number")
    .positive("Amount must be greater than zero"),
  paymentMethod: z.enum(PAYMENT_METHODS),
  notes: z.string().max(500, "Notes cannot exceed 500 characters").optional(),
});

type ExpenseFormValues = z.infer<typeof expenseSchema>;

interface ExpenseFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categories: Category[];
  initialExpense?: Expense | null;
  onSubmit: (data: CreateExpenseInput) => Promise<void>;
}

function ExpenseFormBody({
  categories,
  initialExpense,
  onClose,
  onSubmit,
}: {
  categories: Category[];
  initialExpense?: Expense | null;
  onClose: () => void;
  onSubmit: (data: CreateExpenseInput) => Promise<void>;
}) {
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ExpenseFormValues>({
    resolver: zodResolver(expenseSchema),
    defaultValues: initialExpense
      ? {
          date: initialExpense.date,
          categoryId: initialExpense.categoryId,
          description: initialExpense.description,
          amount: initialExpense.amount,
          paymentMethod: initialExpense.paymentMethod,
          notes: initialExpense.notes,
        }
      : {
          date: todayISO(),
          categoryId: categories[0]?.id ?? "",
          description: "",
          amount: undefined,
          paymentMethod: "Card",
          notes: "",
        },
  });

  const categoryOptions = categories.map((c) => ({ value: c.id, label: c.name }));
  const paymentOptions = PAYMENT_METHODS.map((pm) => ({ value: pm, label: pm }));

  const handleFormSubmit = async (values: ExpenseFormValues) => {
    setSubmitting(true);
    setFormError("");
    try {
      await onSubmit({
        date: values.date,
        categoryId: values.categoryId,
        description: values.description,
        amount: values.amount,
        paymentMethod: values.paymentMethod as PaymentMethod,
        notes: values.notes ?? "",
      });
      onClose();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Failed to save expense.");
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
          label="Category"
          options={categoryOptions}
          placeholder="Select category"
          error={errors.categoryId?.message}
          {...register("categoryId")}
        />
      </div>
      <Input
        label="Description"
        placeholder="e.g. Weekly groceries"
        error={errors.description?.message}
        {...register("description")}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Amount"
          type="number"
          step="0.01"
          min="0.01"
          placeholder="0.00"
          error={errors.amount?.message}
          {...register("amount", { valueAsNumber: true })}
        />
        <Select
          label="Payment Method"
          options={paymentOptions}
          error={errors.paymentMethod?.message}
          {...register("paymentMethod")}
        />
      </div>
      <div>
        <label htmlFor="expense-notes" className="block text-sm font-medium text-text-secondary mb-1">
          Notes (Optional)
        </label>
        <textarea
          id="expense-notes"
          rows={2}
          placeholder="Add receipt reference or details..."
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
          {initialExpense ? "Save Changes" : "Add Expense"}
        </Button>
      </div>
    </form>
  );
}

export function ExpenseFormDialog({
  open,
  onOpenChange,
  categories,
  initialExpense,
  onSubmit,
}: ExpenseFormDialogProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={initialExpense ? "Edit Expense" : "Add Expense"}
      description={
        initialExpense ? "Update transaction details" : "Record a new spending transaction"
      }
    >
      {open && (
        <ExpenseFormBody
          key={initialExpense?.id ?? "new"}
          categories={categories}
          initialExpense={initialExpense}
          onClose={() => onOpenChange(false)}
          onSubmit={onSubmit}
        />
      )}
    </Dialog>
  );
}
