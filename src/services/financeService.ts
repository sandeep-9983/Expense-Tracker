import type {
  Budget,
  Category,
  CreateBudgetInput,
  CreateCategoryInput,
  CreateContributionInput,
  CreateExpenseInput,
  CreateIncomeInput,
  CreateSavingsGoalInput,
  Expense,
  Income,
  SavingsContribution,
  SavingsGoal,
  UpdateBudgetInput,
  UpdateExpenseInput,
  UpdateIncomeInput,
  UpdateSavingsGoalInput,
} from "../types";
import { toMonthStart } from "../utils/date.ts";
import { isDuplicateTransaction, validateMonetaryAmount } from "../utils/finance.ts";
import { AppError, getRepository, type FinanceRepository, type UserFinanceData } from "./index.ts";

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function assertValidDate(date: string, label = "Date"): void {
  if (!ISO_DATE_RE.test(date)) {
    throw new AppError(`${label} must be in YYYY-MM-DD format.`, 400, "VALIDATION_ERROR");
  }
}

export function createFinanceService(repoProvider: () => FinanceRepository = getRepository) {
  return {
    async loadUserData(userId: string): Promise<UserFinanceData> {
      return repoProvider().loadUserData(userId);
    },

    async createCategory(userId: string, input: CreateCategoryInput): Promise<Category> {
      if (input.name.trim().length < 2) {
        throw new AppError("Category name must be at least 2 characters.", 400, "VALIDATION_ERROR");
      }
      return repoProvider().createCategory(userId, input);
    },

    async deleteCategory(userId: string, categoryId: string): Promise<void> {
      return repoProvider().deleteCategory(userId, categoryId);
    },

    async createExpense(
      userId: string,
      input: CreateExpenseInput,
      existingExpenses: Expense[] = []
    ): Promise<Expense> {
      try {
        validateMonetaryAmount(input.amount, "Expense amount");
      } catch (err) {
        throw new AppError((err as Error).message, 400, "VALIDATION_ERROR");
      }
      if (input.description.trim().length < 2) {
        throw new AppError("Description must be at least 2 characters.", 400, "VALIDATION_ERROR");
      }
      if (!input.categoryId) {
        throw new AppError("Category is required.", 400, "VALIDATION_ERROR");
      }
      assertValidDate(input.date);

      if (
        isDuplicateTransaction(existingExpenses, {
          categoryId: input.categoryId,
          amount: input.amount,
          date: input.date,
          description: input.description,
        })
      ) {
        throw new AppError(
          "A duplicate expense with the same details was just submitted.",
          409,
          "DUPLICATE_SUBMISSION"
        );
      }

      return repoProvider().createExpense(userId, input);
    },

    async updateExpense(
      userId: string,
      id: string,
      input: UpdateExpenseInput
    ): Promise<Expense> {
      if (input.amount !== undefined) {
        try {
          validateMonetaryAmount(input.amount, "Expense amount");
        } catch (err) {
          throw new AppError((err as Error).message, 400, "VALIDATION_ERROR");
        }
      }
      if (input.description !== undefined && input.description.trim().length < 2) {
        throw new AppError("Description must be at least 2 characters.", 400, "VALIDATION_ERROR");
      }
      if (input.date !== undefined) assertValidDate(input.date);
      return repoProvider().updateExpense(userId, id, input);
    },

    async deleteExpense(userId: string, id: string): Promise<void> {
      return repoProvider().deleteExpense(userId, id);
    },

    async createIncome(
      userId: string,
      input: CreateIncomeInput,
      existingIncome: Income[] = []
    ): Promise<Income> {
      try {
        validateMonetaryAmount(input.amount, "Income amount");
      } catch (err) {
        throw new AppError((err as Error).message, 400, "VALIDATION_ERROR");
      }
      if (input.description.trim().length < 2) {
        throw new AppError("Description must be at least 2 characters.", 400, "VALIDATION_ERROR");
      }
      if (!input.categoryId) {
        throw new AppError("Income source is required.", 400, "VALIDATION_ERROR");
      }
      assertValidDate(input.date);

      if (
        isDuplicateTransaction(existingIncome, {
          categoryId: input.categoryId,
          amount: input.amount,
          date: input.date,
          description: input.description,
        })
      ) {
        throw new AppError(
          "A duplicate income entry with the same details was just submitted.",
          409,
          "DUPLICATE_SUBMISSION"
        );
      }

      return repoProvider().createIncome(userId, input);
    },

    async updateIncome(
      userId: string,
      id: string,
      input: UpdateIncomeInput
    ): Promise<Income> {
      if (input.amount !== undefined) {
        try {
          validateMonetaryAmount(input.amount, "Income amount");
        } catch (err) {
          throw new AppError((err as Error).message, 400, "VALIDATION_ERROR");
        }
      }
      if (input.description !== undefined && input.description.trim().length < 2) {
        throw new AppError("Description must be at least 2 characters.", 400, "VALIDATION_ERROR");
      }
      if (input.date !== undefined) assertValidDate(input.date);
      return repoProvider().updateIncome(userId, id, input);
    },

    async deleteIncome(userId: string, id: string): Promise<void> {
      return repoProvider().deleteIncome(userId, id);
    },

    async createBudget(userId: string, input: CreateBudgetInput): Promise<Budget> {
      try {
        validateMonetaryAmount(input.amount, "Budget limit");
      } catch (err) {
        throw new AppError((err as Error).message, 400, "VALIDATION_ERROR");
      }
      if (!input.categoryId) {
        throw new AppError("Category is required.", 400, "VALIDATION_ERROR");
      }
      return repoProvider().createBudget(userId, {
        ...input,
        month: toMonthStart(input.month),
      });
    },

    async updateBudget(userId: string, id: string, input: UpdateBudgetInput): Promise<Budget> {
      if (input.amount !== undefined) {
        try {
          validateMonetaryAmount(input.amount, "Budget limit");
        } catch (err) {
          throw new AppError((err as Error).message, 400, "VALIDATION_ERROR");
        }
      }
      return repoProvider().updateBudget(userId, id, {
        ...input,
        ...(input.month ? { month: toMonthStart(input.month) } : {}),
      });
    },

    async deleteBudget(userId: string, id: string): Promise<void> {
      return repoProvider().deleteBudget(userId, id);
    },

    async createSavingsGoal(userId: string, input: CreateSavingsGoalInput): Promise<SavingsGoal> {
      if (input.name.trim().length < 2) {
        throw new AppError("Goal name must be at least 2 characters.", 400, "VALIDATION_ERROR");
      }
      try {
        validateMonetaryAmount(input.targetAmount, "Target amount");
      } catch (err) {
        throw new AppError((err as Error).message, 400, "VALIDATION_ERROR");
      }
      if (input.currentAmount !== undefined && input.currentAmount < 0) {
        throw new AppError("Initial savings cannot be negative.", 400, "VALIDATION_ERROR");
      }
      assertValidDate(input.targetDate, "Target date");
      return repoProvider().createSavingsGoal(userId, input);
    },

    async updateSavingsGoal(
      userId: string,
      id: string,
      input: UpdateSavingsGoalInput
    ): Promise<SavingsGoal> {
      if (input.name !== undefined && input.name.trim().length < 2) {
        throw new AppError("Goal name must be at least 2 characters.", 400, "VALIDATION_ERROR");
      }
      if (input.targetAmount !== undefined) {
        try {
          validateMonetaryAmount(input.targetAmount, "Target amount");
        } catch (err) {
          throw new AppError((err as Error).message, 400, "VALIDATION_ERROR");
        }
      }
      if (input.targetDate !== undefined) assertValidDate(input.targetDate, "Target date");
      return repoProvider().updateSavingsGoal(userId, id, input);
    },

    async deleteSavingsGoal(userId: string, id: string): Promise<void> {
      return repoProvider().deleteSavingsGoal(userId, id);
    },

    async addContribution(
      userId: string,
      input: CreateContributionInput
    ): Promise<{ contribution: SavingsContribution; goal: SavingsGoal }> {
      try {
        validateMonetaryAmount(input.amount, "Contribution amount");
      } catch (err) {
        throw new AppError((err as Error).message, 400, "VALIDATION_ERROR");
      }
      assertValidDate(input.date, "Contribution date");
      return repoProvider().addContribution(userId, input);
    },

    async deleteContribution(
      userId: string,
      contributionId: string
    ): Promise<{ goal: SavingsGoal }> {
      return repoProvider().deleteContribution(userId, contributionId);
    },

    async resetDemoData(userId: string): Promise<UserFinanceData> {
      const repo = repoProvider();
      if (!repo.resetDemoData) {
        throw new AppError("Demo reset is only available in Local Development Mode.", 400, "UNSUPPORTED");
      }
      return repo.resetDemoData(userId);
    },
  };
}

export const financeService = createFinanceService();
