import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Dialog } from "../ui/Dialog";
import { Input } from "../ui/Input";
import { Select } from "../ui/Select";
import { Button } from "../ui/Button";
import type { CategoryType, CreateCategoryInput } from "../../types";

const CATEGORY_COLORS = [
  "#073B32",
  "#79B85B",
  "#104C3E",
  "#E8B75D",
  "#E46F70",
  "#2563eb",
  "#8b5cf6",
  "#64748b",
];

const categorySchema = z.object({
  name: z.string().trim().min(2, "Category name must be at least 2 characters"),
  type: z.enum(["expense", "income"]),
  color: z.string().min(1),
});

type CategoryFormValues = z.infer<typeof categorySchema>;

interface CategoryFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultType?: CategoryType;
  onSubmit: (data: CreateCategoryInput) => Promise<void>;
}

function CategoryFormBody({
  defaultType,
  onClose,
  onSubmit,
}: {
  defaultType: CategoryType;
  onClose: () => void;
  onSubmit: (data: CreateCategoryInput) => Promise<void>;
}) {
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: "",
      type: defaultType,
      color: CATEGORY_COLORS[0],
    },
  });

  const selectedColor = useWatch({ control, name: "color" });

  const handleFormSubmit = async (values: CategoryFormValues) => {
    setSubmitting(true);
    setFormError("");
    try {
      await onSubmit(values);
      onClose();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Failed to create category.");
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
        label="Category Name"
        placeholder="e.g. Pet Care or Consulting"
        error={errors.name?.message}
        {...register("name")}
      />
      <Select
        label="Category Type"
        options={[
          { value: "expense", label: "Expense" },
          { value: "income", label: "Income" },
        ]}
        error={errors.type?.message}
        {...register("type")}
      />
      <div>
        <p className="text-sm font-medium text-text-secondary mb-2">Color</p>
        <div className="flex flex-wrap gap-2">
          {CATEGORY_COLORS.map((color) => (
            <button
              key={color}
              type="button"
              onClick={() => setValue("color", color)}
              className={`h-7 w-7 rounded-full border transition-transform ${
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
          Create Category
        </Button>
      </div>
    </form>
  );
}

export function CategoryFormDialog({
  open,
  onOpenChange,
  defaultType = "expense",
  onSubmit,
}: CategoryFormDialogProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title="Create Custom Category"
      description="Add a personal category for expenses or income"
      maxWidthClass="max-w-md"
    >
      {open && (
        <CategoryFormBody
          key={defaultType}
          defaultType={defaultType}
          onClose={() => onOpenChange(false)}
          onSubmit={onSubmit}
        />
      )}
    </Dialog>
  );
}
