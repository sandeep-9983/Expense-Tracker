import type {
  AuthSession,
  Budget,
  Category,
  CreateBudgetInput,
  CreateCategoryInput,
  CreateContributionInput,
  CreateExpenseInput,
  CreateIncomeInput,
  CreateSavingsGoalInput,
  Expense,
  FullExportPayload,
  Income,
  LoginInput,
  RegisterInput,
  SavingsContribution,
  SavingsGoal,
  UpdateBudgetInput,
  UpdateExpenseInput,
  UpdateIncomeInput,
  UpdateProfileInput,
  UpdateSavingsGoalInput,
  UpdateSettingsInput,
  UserProfile,
  UserSettings,
} from "../types";

export class AppError extends Error {
  public readonly status: number;
  public readonly code: string;

  constructor(message: string, status = 400, code = "BAD_REQUEST") {
    super(message);
    this.name = "AppError";
    this.status = status;
    this.code = code;
  }
}

export const SYSTEM_DEFAULT_CATEGORIES: Category[] = [
  { id: "cat-exp-housing", name: "Housing", icon: "Home", color: "#2563eb", type: "expense", isDefault: true },
  { id: "cat-exp-food", name: "Food & Dining", icon: "UtensilsCrossed", color: "#10b981", type: "expense", isDefault: true },
  { id: "cat-exp-transport", name: "Transportation", icon: "Car", color: "#f59e0b", type: "expense", isDefault: true },
  { id: "cat-exp-utilities", name: "Utilities", icon: "Zap", color: "#ef4444", type: "expense", isDefault: true },
  { id: "cat-exp-health", name: "Healthcare", icon: "HeartPulse", color: "#06b6d4", type: "expense", isDefault: true },
  { id: "cat-exp-entertainment", name: "Entertainment", icon: "Film", color: "#8b5cf6", type: "expense", isDefault: true },
  { id: "cat-exp-shopping", name: "Shopping", icon: "ShoppingBag", color: "#ec4899", type: "expense", isDefault: true },
  { id: "cat-exp-education", name: "Education", icon: "GraduationCap", color: "#84cc16", type: "expense", isDefault: true },
  { id: "cat-exp-subscriptions", name: "Subscriptions", icon: "Repeat", color: "#6366f1", type: "expense", isDefault: true },
  { id: "cat-exp-other", name: "Other", icon: "MoreHorizontal", color: "#64748b", type: "expense", isDefault: true },

  { id: "cat-inc-salary", name: "Salary", icon: "Briefcase", color: "#16a34a", type: "income", isDefault: true },
  { id: "cat-inc-freelance", name: "Freelance", icon: "Laptop", color: "#0ea5e9", type: "income", isDefault: true },
  { id: "cat-inc-investments", name: "Investments", icon: "TrendingUp", color: "#f59e0b", type: "income", isDefault: true },
  { id: "cat-inc-business", name: "Business", icon: "Building2", color: "#6366f1", type: "income", isDefault: true },
  { id: "cat-inc-gifts", name: "Gifts", icon: "Gift", color: "#8b5cf6", type: "income", isDefault: true },
  { id: "cat-inc-other", name: "Other Income", icon: "PlusCircle", color: "#64748b", type: "income", isDefault: true },
];

export interface UserFinanceData {
  categories: Category[];
  expenses: Expense[];
  income: Income[];
  budgets: Budget[];
  savingsGoals: SavingsGoal[];
  savingsContributions: SavingsContribution[];
}

export interface FinanceRepository {
  readonly mode: "supabase" | "local";

  // Authentication & Session
  getSession(): Promise<AuthSession | null>;
  login(input: LoginInput): Promise<AuthSession>;
  register(input: RegisterInput): Promise<{ session: AuthSession | null; requiresEmailConfirmation: boolean }>;
  loginDemo?(): Promise<AuthSession>;
  logout(): Promise<void>;
  requestPasswordReset(email: string): Promise<void>;
  resetPassword(newPassword: string, token?: string): Promise<void>;
  changePassword(currentPassword: string, newPassword: string): Promise<void>;
  deleteAccount(): Promise<void>;

  // Profile & Settings
  updateProfile(userId: string, input: UpdateProfileInput): Promise<UserProfile>;
  updateSettings(userId: string, input: UpdateSettingsInput): Promise<UserSettings>;

  // Domain Data
  loadUserData(userId: string): Promise<UserFinanceData>;

  // Categories
  createCategory(userId: string, input: CreateCategoryInput): Promise<Category>;
  deleteCategory(userId: string, categoryId: string): Promise<void>;

  // Expenses
  createExpense(userId: string, input: CreateExpenseInput): Promise<Expense>;
  updateExpense(userId: string, id: string, input: UpdateExpenseInput): Promise<Expense>;
  deleteExpense(userId: string, id: string): Promise<void>;

  // Income
  createIncome(userId: string, input: CreateIncomeInput): Promise<Income>;
  updateIncome(userId: string, id: string, input: UpdateIncomeInput): Promise<Income>;
  deleteIncome(userId: string, id: string): Promise<void>;

  // Budgets
  createBudget(userId: string, input: CreateBudgetInput): Promise<Budget>;
  updateBudget(userId: string, id: string, input: UpdateBudgetInput): Promise<Budget>;
  deleteBudget(userId: string, id: string): Promise<void>;

  // Savings Goals & Contributions
  createSavingsGoal(userId: string, input: CreateSavingsGoalInput): Promise<SavingsGoal>;
  updateSavingsGoal(userId: string, id: string, input: UpdateSavingsGoalInput): Promise<SavingsGoal>;
  deleteSavingsGoal(userId: string, id: string): Promise<void>;
  addContribution(userId: string, input: CreateContributionInput): Promise<{
    contribution: SavingsContribution;
    goal: SavingsGoal;
  }>;
  deleteContribution(userId: string, contributionId: string): Promise<{
    goal: SavingsGoal;
  }>;

  // Export & Local Utilities
  exportAllData(userId: string): Promise<FullExportPayload>;
  resetDemoData?(userId: string): Promise<UserFinanceData>;
}
