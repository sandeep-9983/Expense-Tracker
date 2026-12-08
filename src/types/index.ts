export type Currency = "INR" | "USD" | "EUR";
export type ThemeId = "ghost" | "ghibli" | "normal" | "anime" | "motivation";
export type ThemeMode = ThemeId;
export type CategoryType = "expense" | "income";

export const PAYMENT_METHODS = [
  "UPI",
  "Card",
  "Bank Transfer",
  "Cash",
  "Wallet",
  "Other",
] as const;

export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  avatarUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface UserSettings {
  userId: string;
  currency: Currency;
  theme: ThemeMode;
  emailNotifications: boolean;
  budgetAlertThreshold: number;
  createdAt: string;
  updatedAt: string;
}

export interface AuthSession {
  user: UserProfile;
  settings: UserSettings;
  mode: "supabase" | "local";
}

export interface Category {
  id: string;
  userId?: string | null;
  name: string;
  icon: string;
  color: string;
  type: CategoryType;
  isDefault: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Expense {
  id: string;
  userId: string;
  categoryId: string;
  amount: number;
  description: string;
  paymentMethod: PaymentMethod;
  date: string; // YYYY-MM-DD
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface Income {
  id: string;
  userId: string;
  categoryId: string;
  amount: number;
  description: string;
  date: string; // YYYY-MM-DD
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface Budget {
  id: string;
  userId: string;
  categoryId: string;
  amount: number;
  month: string; // YYYY-MM-01
  createdAt: string;
  updatedAt: string;
}

export type BudgetStatus = "on_track" | "near_limit" | "over_budget";

export interface BudgetWithProgress extends Budget {
  category?: Category;
  spent: number;
  remaining: number;
  overAmount: number;
  percentage: number;
  status: BudgetStatus;
}

export interface SavingsGoal {
  id: string;
  userId: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  targetDate: string; // YYYY-MM-DD
  color: string;
  icon: string;
  status: "active" | "completed";
  createdAt: string;
  updatedAt: string;
}

export interface SavingsContribution {
  id: string;
  goalId: string;
  userId: string;
  amount: number;
  date: string; // YYYY-MM-DD
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface UnifiedTransaction {
  id: string;
  type: "expense" | "income";
  amount: number;
  categoryId: string;
  categoryName: string;
  categoryColor: string;
  description: string;
  paymentMethod?: PaymentMethod;
  date: string;
  notes: string;
}

export interface DashboardSummary {
  totalBalance: number;
  totalIncome: number;
  totalExpenses: number;
  monthlyIncome: number;
  monthlyExpenses: number;
  monthlySavings: number;
  savingsRate: number;
  totalBudgeted: number;
  totalBudgetSpent: number;
  availableBudget: number;
  totalSavedInGoals: number;
  totalSavingsTarget: number;
  incomeChangePct: number | null;
  expenseChangePct: number | null;
}

export interface MonthlyTrend {
  monthKey: string; // YYYY-MM
  month: string; // Short label e.g. Dec 2026
  income: number;
  expenses: number;
  savings: number;
}

export interface CategoryBreakdown {
  categoryId: string;
  category: string;
  amount: number;
  percentage: number;
  color: string;
  count: number;
}

export interface BudgetAlert {
  budgetId: string;
  categoryName: string;
  percentage: number;
  status: BudgetStatus;
  spent: number;
  limit: number;
}

export interface CreateExpenseInput {
  categoryId: string;
  amount: number;
  description: string;
  paymentMethod: PaymentMethod;
  date: string;
  notes?: string;
}

export type UpdateExpenseInput = Partial<CreateExpenseInput>;

export interface CreateIncomeInput {
  categoryId: string;
  amount: number;
  description: string;
  date: string;
  notes?: string;
}

export type UpdateIncomeInput = Partial<CreateIncomeInput>;

export interface CreateBudgetInput {
  categoryId: string;
  amount: number;
  month: string; // YYYY-MM-01
}

export type UpdateBudgetInput = Partial<CreateBudgetInput>;

export interface CreateSavingsGoalInput {
  name: string;
  targetAmount: number;
  currentAmount?: number;
  targetDate: string;
  color: string;
  icon?: string;
}

export type UpdateSavingsGoalInput = Partial<CreateSavingsGoalInput>;

export interface CreateContributionInput {
  goalId: string;
  amount: number;
  date: string;
  notes?: string;
}

export interface CreateCategoryInput {
  name: string;
  type: CategoryType;
  color: string;
  icon?: string;
}

export interface RegisterInput {
  fullName: string;
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface UpdateProfileInput {
  fullName: string;
  email?: string;
}

export interface UpdateSettingsInput {
  currency?: Currency;
  theme?: ThemeMode;
  emailNotifications?: boolean;
  budgetAlertThreshold?: number;
}

export interface FullExportPayload {
  exportedAt: string;
  profile: UserProfile;
  settings: UserSettings;
  categories: Category[];
  expenses: Expense[];
  income: Income[];
  budgets: Budget[];
  savingsGoals: SavingsGoal[];
  savingsContributions: SavingsContribution[];
}
