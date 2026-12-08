import { getSupabaseClient } from "../lib/supabase.ts";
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
  PaymentMethod,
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
import { toMonthStart, todayISO } from "../utils/date.ts";
import { getThemePolarity, isValidThemeId, normalizeThemeId } from "../themes/themeConfig.ts";
import { AppError, type FinanceRepository, type UserFinanceData } from "./repository.ts";

interface DbProfileRow {
  id: string;
  email: string;
  full_name: string;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

interface DbSettingsRow {
  user_id: string;
  currency: "INR" | "USD" | "EUR";
  theme: string;
  email_notifications: boolean;
  budget_alert_threshold: number;
  created_at: string;
  updated_at: string;
}

interface DbCategoryRow {
  id: string;
  user_id: string | null;
  name: string;
  icon: string;
  color: string;
  type: "expense" | "income";
  is_default: boolean;
  created_at: string;
  updated_at: string;
}

interface DbExpenseRow {
  id: string;
  user_id: string;
  category_id: string;
  amount: number | string;
  description: string;
  payment_method: PaymentMethod;
  date: string;
  notes: string;
  created_at: string;
  updated_at: string;
}

interface DbIncomeRow {
  id: string;
  user_id: string;
  category_id: string;
  amount: number | string;
  description: string;
  date: string;
  notes: string;
  created_at: string;
  updated_at: string;
}

interface DbBudgetRow {
  id: string;
  user_id: string;
  category_id: string;
  amount: number | string;
  month: string;
  created_at: string;
  updated_at: string;
}

interface DbSavingsGoalRow {
  id: string;
  user_id: string;
  name: string;
  target_amount: number | string;
  current_amount: number | string;
  target_date: string;
  color: string;
  icon: string;
  status: "active" | "completed";
  created_at: string;
  updated_at: string;
}

interface DbContributionRow {
  id: string;
  goal_id: string;
  user_id: string;
  amount: number | string;
  date: string;
  notes: string;
  created_at: string;
  updated_at: string;
}

function mapProfile(row: DbProfileRow): UserProfile {
  return {
    id: row.id,
    email: row.email,
    fullName: row.full_name,
    avatarUrl: row.avatar_url ?? undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapSettings(row: DbSettingsRow, preferredTheme?: unknown): UserSettings {
  const resolvedTheme = isValidThemeId(preferredTheme)
    ? preferredTheme
    : normalizeThemeId(row.theme);
  return {
    userId: row.user_id,
    currency: row.currency,
    theme: resolvedTheme,
    emailNotifications: row.email_notifications,
    budgetAlertThreshold: Number(row.budget_alert_threshold),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapCategory(row: DbCategoryRow): Category {
  return {
    id: row.id,
    userId: row.user_id,
    name: row.name,
    icon: row.icon,
    color: row.color,
    type: row.type,
    isDefault: row.is_default,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapExpense(row: DbExpenseRow): Expense {
  return {
    id: row.id,
    userId: row.user_id,
    categoryId: row.category_id,
    amount: Number(row.amount),
    description: row.description,
    paymentMethod: row.payment_method,
    date: row.date,
    notes: row.notes ?? "",
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapIncome(row: DbIncomeRow): Income {
  return {
    id: row.id,
    userId: row.user_id,
    categoryId: row.category_id,
    amount: Number(row.amount),
    description: row.description,
    date: row.date,
    notes: row.notes ?? "",
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapBudget(row: DbBudgetRow): Budget {
  return {
    id: row.id,
    userId: row.user_id,
    categoryId: row.category_id,
    amount: Number(row.amount),
    month: row.month,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapSavingsGoal(row: DbSavingsGoalRow): SavingsGoal {
  return {
    id: row.id,
    userId: row.user_id,
    name: row.name,
    targetAmount: Number(row.target_amount),
    currentAmount: Number(row.current_amount),
    targetDate: row.target_date,
    color: row.color,
    icon: row.icon,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapContribution(row: DbContributionRow): SavingsContribution {
  return {
    id: row.id,
    goalId: row.goal_id,
    userId: row.user_id,
    amount: Number(row.amount),
    date: row.date,
    notes: row.notes ?? "",
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function throwPgError(error: { message: string; code?: string } | null): never {
  if (!error) throw new AppError("Unknown database error.", 500, "DB_ERROR");
  if (error.code === "23505") {
    throw new AppError("This record already exists.", 409, "CONFLICT");
  }
  if (error.code === "23503") {
    throw new AppError("Referenced record does not exist or is in use.", 409, "FOREIGN_KEY_ERROR");
  }
  throw new AppError(error.message, 400, error.code ?? "SUPABASE_ERROR");
}

export class SupabaseRepository implements FinanceRepository {
  public readonly mode = "supabase" as const;

  private async fetchProfileAndSettings(
    userId: string,
    emailFallback: string,
    nameFallback: string,
    preferredTheme?: unknown
  ): Promise<{ profile: UserProfile; settings: UserSettings }> {
    const client = getSupabaseClient();
    const [profileRes, settingsRes] = await Promise.all([
      client.from("profiles").select("*").eq("id", userId).maybeSingle(),
      client.from("user_settings").select("*").eq("user_id", userId).maybeSingle(),
    ]);

    if (profileRes.error) throwPgError(profileRes.error);
    if (settingsRes.error) throwPgError(settingsRes.error);

    let profile: UserProfile;
    if (!profileRes.data) {
      const inserted = await client
        .from("profiles")
        .upsert({ id: userId, email: emailFallback, full_name: nameFallback })
        .select()
        .single();
      if (inserted.error) throwPgError(inserted.error);
      profile = mapProfile(inserted.data as DbProfileRow);
    } else {
      profile = mapProfile(profileRes.data as DbProfileRow);
    }

    let settings: UserSettings;
    if (!settingsRes.data) {
      const inserted = await client
        .from("user_settings")
        .upsert({ user_id: userId })
        .select()
        .single();
      if (inserted.error) throwPgError(inserted.error);
      settings = mapSettings(inserted.data as DbSettingsRow, preferredTheme);
    } else {
      settings = mapSettings(settingsRes.data as DbSettingsRow, preferredTheme);
    }

    return { profile, settings };
  }

  async getSession(): Promise<AuthSession | null> {
    const client = getSupabaseClient();
    const { data, error } = await client.auth.getSession();
    if (error) throw new AppError(error.message, 401, "AUTH_ERROR");
    const authUser = data.session?.user;
    if (!authUser) return null;

    const fallbackName =
      (authUser.user_metadata?.full_name as string | undefined) ||
      (authUser.user_metadata?.name as string | undefined) ||
      authUser.email?.split("@")[0] ||
      "User";

    const { profile, settings } = await this.fetchProfileAndSettings(
      authUser.id,
      authUser.email ?? "",
      fallbackName,
      authUser.user_metadata?.app_theme
    );
    return { user: profile, settings, mode: "supabase" };
  }

  async login(input: LoginInput): Promise<AuthSession> {
    const client = getSupabaseClient();
    const { data, error } = await client.auth.signInWithPassword({
      email: input.email.trim(),
      password: input.password,
    });
    if (error || !data.user) {
      throw new AppError(error?.message || "Invalid credentials.", 401, "INVALID_CREDENTIALS");
    }

    const fallbackName =
      (data.user.user_metadata?.full_name as string | undefined) ||
      data.user.email?.split("@")[0] ||
      "User";
    const { profile, settings } = await this.fetchProfileAndSettings(
      data.user.id,
      data.user.email ?? input.email,
      fallbackName,
      data.user.user_metadata?.app_theme
    );
    return { user: profile, settings, mode: "supabase" };
  }

  async register(
    input: RegisterInput
  ): Promise<{ session: AuthSession | null; requiresEmailConfirmation: boolean }> {
    const client = getSupabaseClient();
    const emailRedirectTo =
      typeof window !== "undefined" ? `${window.location.origin}/login` : undefined;
    const { data, error } = await client.auth.signUp({
      email: input.email.trim(),
      password: input.password,
      options: {
        ...(emailRedirectTo ? { emailRedirectTo } : {}),
        data: {
          full_name: input.fullName.trim(),
        },
      },
    });
    if (error) {
      throw new AppError(error.message, 400, "REGISTER_FAILED");
    }
    if (!data.session || !data.user) {
      return { session: null, requiresEmailConfirmation: true };
    }

    const { profile, settings } = await this.fetchProfileAndSettings(
      data.user.id,
      data.user.email ?? input.email,
      input.fullName.trim(),
      data.user.user_metadata?.app_theme
    );
    return {
      session: { user: profile, settings, mode: "supabase" },
      requiresEmailConfirmation: false,
    };
  }

  async logout(): Promise<void> {
    const client = getSupabaseClient();
    const { error } = await client.auth.signOut();
    if (error) throw new AppError(error.message, 500, "LOGOUT_FAILED");
  }

  async requestPasswordReset(email: string): Promise<void> {
    const client = getSupabaseClient();
    const redirectTo = `${window.location.origin}/reset-password`;
    const { error } = await client.auth.resetPasswordForEmail(email.trim(), { redirectTo });
    if (error) throw new AppError(error.message, 400, "RESET_EMAIL_FAILED");
  }

  async resetPassword(newPassword: string): Promise<void> {
    const client = getSupabaseClient();
    const { error } = await client.auth.updateUser({ password: newPassword });
    if (error) throw new AppError(error.message, 400, "RESET_PASSWORD_FAILED");
  }

  async changePassword(_currentPassword: string, newPassword: string): Promise<void> {
    const client = getSupabaseClient();
    const { error } = await client.auth.updateUser({ password: newPassword });
    if (error) throw new AppError(error.message, 400, "CHANGE_PASSWORD_FAILED");
  }

  async deleteAccount(): Promise<void> {
    // Client anon key cannot delete auth.users directly without an Edge Function.
    // Sign out and notify caller clearly if full auth deletion requires server-side Edge Function.
    throw new AppError(
      "Account deletion in Supabase requires a configured Supabase Edge Function with service-role privileges.",
      501,
      "EDGE_FUNCTION_REQUIRED"
    );
  }

  async updateProfile(userId: string, input: UpdateProfileInput): Promise<UserProfile> {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from("profiles")
      .update({
        full_name: input.fullName.trim(),
        ...(input.email ? { email: input.email.trim().toLowerCase() } : {}),
      })
      .eq("id", userId)
      .select()
      .single();
    if (error) throwPgError(error);
    return mapProfile(data as DbProfileRow);
  }

  async updateSettings(userId: string, input: UpdateSettingsInput): Promise<UserSettings> {
    const client = getSupabaseClient();
    const payload: Record<string, unknown> = {};
    if (input.currency !== undefined) payload.currency = input.currency;
    if (input.theme !== undefined) {
      // Persist the 5-theme ID in Supabase auth user_metadata and map polarity to
      // user_settings.theme ('light' | 'dark') to honor existing DB constraints.
      const normalized = normalizeThemeId(input.theme);
      payload.theme = getThemePolarity(normalized);
      await client.auth.updateUser({ data: { app_theme: normalized } });
    }
    if (input.emailNotifications !== undefined) payload.email_notifications = input.emailNotifications;
    if (input.budgetAlertThreshold !== undefined) {
      payload.budget_alert_threshold = input.budgetAlertThreshold;
    }

    const { data, error } = await client
      .from("user_settings")
      .update(payload)
      .eq("user_id", userId)
      .select()
      .single();
    if (error) throwPgError(error);

    let preferredTheme = input.theme;
    if (!preferredTheme) {
      const { data: userRes } = await client.auth.getUser();
      preferredTheme = userRes.user?.user_metadata?.app_theme;
    }
    return mapSettings(data as DbSettingsRow, preferredTheme);
  }

  async loadUserData(userId: string): Promise<UserFinanceData> {
    const client = getSupabaseClient();
    const [catRes, expRes, incRes, bdgRes, goalRes, contribRes] = await Promise.all([
      client.from("categories").select("*").order("is_default", { ascending: false }).order("name"),
      client.from("expenses").select("*").eq("user_id", userId).order("date", { ascending: false }),
      client.from("income").select("*").eq("user_id", userId).order("date", { ascending: false }),
      client.from("budgets").select("*").eq("user_id", userId).order("month", { ascending: false }),
      client.from("savings_goals").select("*").eq("user_id", userId).order("target_date", { ascending: true }),
      client.from("savings_contributions").select("*").eq("user_id", userId).order("date", { ascending: false }),
    ]);

    if (catRes.error) throwPgError(catRes.error);
    if (expRes.error) throwPgError(expRes.error);
    if (incRes.error) throwPgError(incRes.error);
    if (bdgRes.error) throwPgError(bdgRes.error);
    if (goalRes.error) throwPgError(goalRes.error);
    if (contribRes.error) throwPgError(contribRes.error);

    return {
      categories: (catRes.data as DbCategoryRow[]).map(mapCategory),
      expenses: (expRes.data as DbExpenseRow[]).map(mapExpense),
      income: (incRes.data as DbIncomeRow[]).map(mapIncome),
      budgets: (bdgRes.data as DbBudgetRow[]).map(mapBudget),
      savingsGoals: (goalRes.data as DbSavingsGoalRow[]).map(mapSavingsGoal),
      savingsContributions: (contribRes.data as DbContributionRow[]).map(mapContribution),
    };
  }

  async createCategory(userId: string, input: CreateCategoryInput): Promise<Category> {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from("categories")
      .insert({
        user_id: userId,
        name: input.name.trim(),
        type: input.type,
        color: input.color,
        icon: input.icon ?? "Tag",
        is_default: false,
      })
      .select()
      .single();
    if (error) throwPgError(error);
    return mapCategory(data as DbCategoryRow);
  }

  async deleteCategory(userId: string, categoryId: string): Promise<void> {
    const client = getSupabaseClient();
    const { error } = await client
      .from("categories")
      .delete()
      .eq("id", categoryId)
      .eq("user_id", userId);
    if (error) throwPgError(error);
  }

  async createExpense(userId: string, input: CreateExpenseInput): Promise<Expense> {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from("expenses")
      .insert({
        user_id: userId,
        category_id: input.categoryId,
        amount: input.amount,
        description: input.description.trim(),
        payment_method: input.paymentMethod,
        date: input.date,
        notes: (input.notes ?? "").trim(),
      })
      .select()
      .single();
    if (error) throwPgError(error);
    return mapExpense(data as DbExpenseRow);
  }

  async updateExpense(userId: string, id: string, input: UpdateExpenseInput): Promise<Expense> {
    const client = getSupabaseClient();
    const payload: Record<string, unknown> = {};
    if (input.categoryId !== undefined) payload.category_id = input.categoryId;
    if (input.amount !== undefined) payload.amount = input.amount;
    if (input.description !== undefined) payload.description = input.description.trim();
    if (input.paymentMethod !== undefined) payload.payment_method = input.paymentMethod;
    if (input.date !== undefined) payload.date = input.date;
    if (input.notes !== undefined) payload.notes = input.notes.trim();

    const { data, error } = await client
      .from("expenses")
      .update(payload)
      .eq("id", id)
      .eq("user_id", userId)
      .select()
      .single();
    if (error) throwPgError(error);
    return mapExpense(data as DbExpenseRow);
  }

  async deleteExpense(userId: string, id: string): Promise<void> {
    const client = getSupabaseClient();
    const { error } = await client.from("expenses").delete().eq("id", id).eq("user_id", userId);
    if (error) throwPgError(error);
  }

  async createIncome(userId: string, input: CreateIncomeInput): Promise<Income> {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from("income")
      .insert({
        user_id: userId,
        category_id: input.categoryId,
        amount: input.amount,
        description: input.description.trim(),
        date: input.date,
        notes: (input.notes ?? "").trim(),
      })
      .select()
      .single();
    if (error) throwPgError(error);
    return mapIncome(data as DbIncomeRow);
  }

  async updateIncome(userId: string, id: string, input: UpdateIncomeInput): Promise<Income> {
    const client = getSupabaseClient();
    const payload: Record<string, unknown> = {};
    if (input.categoryId !== undefined) payload.category_id = input.categoryId;
    if (input.amount !== undefined) payload.amount = input.amount;
    if (input.description !== undefined) payload.description = input.description.trim();
    if (input.date !== undefined) payload.date = input.date;
    if (input.notes !== undefined) payload.notes = input.notes.trim();

    const { data, error } = await client
      .from("income")
      .update(payload)
      .eq("id", id)
      .eq("user_id", userId)
      .select()
      .single();
    if (error) throwPgError(error);
    return mapIncome(data as DbIncomeRow);
  }

  async deleteIncome(userId: string, id: string): Promise<void> {
    const client = getSupabaseClient();
    const { error } = await client.from("income").delete().eq("id", id).eq("user_id", userId);
    if (error) throwPgError(error);
  }

  async createBudget(userId: string, input: CreateBudgetInput): Promise<Budget> {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from("budgets")
      .insert({
        user_id: userId,
        category_id: input.categoryId,
        amount: input.amount,
        month: toMonthStart(input.month),
      })
      .select()
      .single();
    if (error) throwPgError(error);
    return mapBudget(data as DbBudgetRow);
  }

  async updateBudget(userId: string, id: string, input: UpdateBudgetInput): Promise<Budget> {
    const client = getSupabaseClient();
    const payload: Record<string, unknown> = {};
    if (input.categoryId !== undefined) payload.category_id = input.categoryId;
    if (input.amount !== undefined) payload.amount = input.amount;
    if (input.month !== undefined) payload.month = toMonthStart(input.month);

    const { data, error } = await client
      .from("budgets")
      .update(payload)
      .eq("id", id)
      .eq("user_id", userId)
      .select()
      .single();
    if (error) throwPgError(error);
    return mapBudget(data as DbBudgetRow);
  }

  async deleteBudget(userId: string, id: string): Promise<void> {
    const client = getSupabaseClient();
    const { error } = await client.from("budgets").delete().eq("id", id).eq("user_id", userId);
    if (error) throwPgError(error);
  }

  async createSavingsGoal(userId: string, input: CreateSavingsGoalInput): Promise<SavingsGoal> {
    const client = getSupabaseClient();
    const initialAmount = input.currentAmount ?? 0;

    const { data, error } = await client
      .from("savings_goals")
      .insert({
        user_id: userId,
        name: input.name.trim(),
        target_amount: input.targetAmount,
        current_amount: 0,
        target_date: input.targetDate,
        color: input.color,
        icon: input.icon ?? "Target",
        status: "active",
      })
      .select()
      .single();
    if (error) throwPgError(error);

    const createdGoal = mapSavingsGoal(data as DbSavingsGoalRow);

    if (initialAmount > 0) {
      const { error: contribErr } = await client.from("savings_contributions").insert({
        goal_id: createdGoal.id,
        user_id: userId,
        amount: initialAmount,
        date: todayISO(),
        notes: "Initial savings balance",
      });
      if (contribErr) throwPgError(contribErr);

      const { data: syncedGoal, error: goalErr } = await client
        .from("savings_goals")
        .select("*")
        .eq("id", createdGoal.id)
        .eq("user_id", userId)
        .single();
      if (goalErr) throwPgError(goalErr);
      return mapSavingsGoal(syncedGoal as DbSavingsGoalRow);
    }

    return createdGoal;
  }

  async updateSavingsGoal(
    userId: string,
    id: string,
    input: UpdateSavingsGoalInput
  ): Promise<SavingsGoal> {
    const client = getSupabaseClient();
    const payload: Record<string, unknown> = {};
    if (input.name !== undefined) payload.name = input.name.trim();
    if (input.targetAmount !== undefined) payload.target_amount = input.targetAmount;
    if (input.currentAmount !== undefined) payload.current_amount = input.currentAmount;
    if (input.targetDate !== undefined) payload.target_date = input.targetDate;
    if (input.color !== undefined) payload.color = input.color;
    if (input.icon !== undefined) payload.icon = input.icon;

    const { data, error } = await client
      .from("savings_goals")
      .update(payload)
      .eq("id", id)
      .eq("user_id", userId)
      .select()
      .single();
    if (error) throwPgError(error);
    return mapSavingsGoal(data as DbSavingsGoalRow);
  }

  async deleteSavingsGoal(userId: string, id: string): Promise<void> {
    const client = getSupabaseClient();
    const { error } = await client.from("savings_goals").delete().eq("id", id).eq("user_id", userId);
    if (error) throwPgError(error);
  }

  async addContribution(
    userId: string,
    input: CreateContributionInput
  ): Promise<{ contribution: SavingsContribution; goal: SavingsGoal }> {
    const client = getSupabaseClient();
    const { data: contribRow, error } = await client
      .from("savings_contributions")
      .insert({
        goal_id: input.goalId,
        user_id: userId,
        amount: input.amount,
        date: input.date,
        notes: (input.notes ?? "").trim(),
      })
      .select()
      .single();
    if (error) throwPgError(error);

    const { data: goalRow, error: goalError } = await client
      .from("savings_goals")
      .select("*")
      .eq("id", input.goalId)
      .eq("user_id", userId)
      .single();
    if (goalError) throwPgError(goalError);

    return {
      contribution: mapContribution(contribRow as DbContributionRow),
      goal: mapSavingsGoal(goalRow as DbSavingsGoalRow),
    };
  }

  async deleteContribution(
    userId: string,
    contributionId: string
  ): Promise<{ goal: SavingsGoal }> {
    const client = getSupabaseClient();
    const { data: target, error: findErr } = await client
      .from("savings_contributions")
      .select("goal_id")
      .eq("id", contributionId)
      .eq("user_id", userId)
      .single();
    if (findErr) throwPgError(findErr);

    const { error } = await client
      .from("savings_contributions")
      .delete()
      .eq("id", contributionId)
      .eq("user_id", userId);
    if (error) throwPgError(error);

    const { data: goalRow, error: goalErr } = await client
      .from("savings_goals")
      .select("*")
      .eq("id", (target as { goal_id: string }).goal_id)
      .eq("user_id", userId)
      .single();
    if (goalErr) throwPgError(goalErr);

    return { goal: mapSavingsGoal(goalRow as DbSavingsGoalRow) };
  }

  async exportAllData(userId: string): Promise<FullExportPayload> {
    const session = await this.getSession();
    if (!session) throw new AppError("Session expired.", 401, "UNAUTHORIZED");
    const data = await this.loadUserData(userId);
    return {
      exportedAt: new Date().toISOString(),
      profile: session.user,
      settings: session.settings,
      ...data,
    };
  }
}
