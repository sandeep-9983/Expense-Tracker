import { createContext } from "react";
import type {
  Budget,
  BudgetAlert,
  BudgetWithProgress,
  Category,
  CreateBudgetInput,
  CreateCategoryInput,
  CreateContributionInput,
  CreateExpenseInput,
  CreateIncomeInput,
  CreateSavingsGoalInput,
  DashboardSummary,
  Expense,
  Income,
  SavingsContribution,
  SavingsGoal,
  UpdateBudgetInput,
  UpdateExpenseInput,
  UpdateIncomeInput,
  UpdateSavingsGoalInput,
} from "../types";

export interface FinanceContextValue {
  categories: Category[];
  expenseCategories: Category[];
  incomeCategories: Category[];
  expenses: Expense[];
  income: Income[];
  budgets: Budget[];
  budgetsWithProgress: BudgetWithProgress[];
  budgetAlerts: BudgetAlert[];
  savingsGoals: SavingsGoal[];
  savingsContributions: SavingsContribution[];
  summary: DashboardSummary;
  isLoading: boolean;
  error: string | null;
  refreshData: () => Promise<void>;

  createCategory: (input: CreateCategoryInput) => Promise<Category>;
  deleteCategory: (categoryId: string) => Promise<void>;

  createExpense: (input: CreateExpenseInput) => Promise<Expense>;
  updateExpense: (id: string, input: UpdateExpenseInput) => Promise<Expense>;
  deleteExpense: (id: string) => Promise<void>;

  createIncome: (input: CreateIncomeInput) => Promise<Income>;
  updateIncome: (id: string, input: UpdateIncomeInput) => Promise<Income>;
  deleteIncome: (id: string) => Promise<void>;

  createBudget: (input: CreateBudgetInput) => Promise<Budget>;
  updateBudget: (id: string, input: UpdateBudgetInput) => Promise<Budget>;
  deleteBudget: (id: string) => Promise<void>;

  createSavingsGoal: (input: CreateSavingsGoalInput) => Promise<SavingsGoal>;
  updateSavingsGoal: (id: string, input: UpdateSavingsGoalInput) => Promise<SavingsGoal>;
  deleteSavingsGoal: (id: string) => Promise<void>;
  addContribution: (input: CreateContributionInput) => Promise<void>;
  deleteContribution: (contributionId: string) => Promise<void>;

  resetDemoData: () => Promise<void>;
}

export const FinanceContext = createContext<FinanceContextValue | null>(null);
