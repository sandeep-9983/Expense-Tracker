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
import { getCurrentMonthStart, getOffsetMonthStart, toMonthStart, todayISO } from "../utils/date.ts";
import { fromCents, toCents } from "../utils/finance.ts";
import { normalizeThemeId } from "../themes/themeConfig.ts";
import {
  AppError,
  SYSTEM_DEFAULT_CATEGORIES,
  type FinanceRepository,
  type UserFinanceData,
} from "./repository.ts";

const STORAGE_KEY = "expense_tracker_local_db_v1";
const DEMO_USER_ID = "local-demo-user";

interface StoredUserRecord {
  profile: UserProfile;
  passwordHash: string;
  settings: UserSettings;
  categories: Category[];
  expenses: Expense[];
  income: Income[];
  budgets: Budget[];
  savingsGoals: SavingsGoal[];
  savingsContributions: SavingsContribution[];
}

interface LocalDatabase {
  currentUserId: string | null;
  resetRequests: Record<string, { email: string; token: string; expiresAt: number }>;
  users: Record<string, StoredUserRecord>;
}

const memoryStorage = new Map<string, string>();

function getBrowserStorage(): Storage | null {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    // Fallback to in-memory storage when localStorage is unavailable
  }
  return null;
}

function readRawStorage(key: string): string | null {
  const storage = getBrowserStorage();
  if (storage) return storage.getItem(key);
  return memoryStorage.get(key) ?? null;
}

function writeRawStorage(key: string, value: string): void {
  const storage = getBrowserStorage();
  if (storage) {
    storage.setItem(key, value);
    return;
  }
  memoryStorage.set(key, value);
}

function simpleHash(password: string): string {
  // Deterministic lightweight hash for local demo mode only (Supabase Auth handles real auth).
  let hash = 2166136261;
  for (let i = 0; i < password.length; i += 1) {
    hash ^= password.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return `local_${(hash >>> 0).toString(16)}`;
}

function generateId(prefix: string): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function buildMonthDate(monthStart: string, day: number): string {
  const ym = monthStart.slice(0, 7);
  return `${ym}-${String(day).padStart(2, "0")}`;
}

function createDemoSeedData(userId: string): Pick<
  StoredUserRecord,
  "categories" | "expenses" | "income" | "budgets" | "savingsGoals" | "savingsContributions"
> {
  const now = new Date().toISOString();
  const m0 = getCurrentMonthStart();
  const m1 = getOffsetMonthStart(m0, -1);
  const m2 = getOffsetMonthStart(m0, -2);
  const m3 = getOffsetMonthStart(m0, -3);
  const m4 = getOffsetMonthStart(m0, -4);
  const m5 = getOffsetMonthStart(m0, -5);

  const expenses: Expense[] = [
    { id: "exp-1", userId, categoryId: "cat-exp-housing", amount: 24000, description: "Monthly apartment rent", paymentMethod: "Bank Transfer", date: buildMonthDate(m0, 2), notes: "Paid via NEFT", createdAt: now, updatedAt: now },
    { id: "exp-2", userId, categoryId: "cat-exp-food", amount: 5400, description: "Weekly supermarket groceries", paymentMethod: "UPI", date: buildMonthDate(m0, 4), notes: "Fresh produce & pantry", createdAt: now, updatedAt: now },
    { id: "exp-3", userId, categoryId: "cat-exp-utilities", amount: 2650, description: "Electricity & broadband bill", paymentMethod: "UPI", date: buildMonthDate(m0, 5), notes: "Auto-pay scheduled", createdAt: now, updatedAt: now },
    { id: "exp-4", userId, categoryId: "cat-exp-transport", amount: 3100, description: "Fuel & metro pass top-up", paymentMethod: "Card", date: buildMonthDate(m0, 6), notes: "", createdAt: now, updatedAt: now },
    { id: "exp-5", userId, categoryId: "cat-exp-subscriptions", amount: 1299, description: "Cloud storage & streaming", paymentMethod: "Card", date: buildMonthDate(m0, 3), notes: "Monthly recurring", createdAt: now, updatedAt: now },
    { id: "exp-6", userId, categoryId: "cat-exp-food", amount: 2150, description: "Team lunch & coffee", paymentMethod: "UPI", date: buildMonthDate(m0, 6), notes: "", createdAt: now, updatedAt: now },
    // Prior months for rich analytics trends
    { id: "exp-7", userId, categoryId: "cat-exp-housing", amount: 24000, description: "Apartment rent", paymentMethod: "Bank Transfer", date: buildMonthDate(m1, 2), notes: "", createdAt: now, updatedAt: now },
    { id: "exp-8", userId, categoryId: "cat-exp-food", amount: 8200, description: "Groceries & dining", paymentMethod: "UPI", date: buildMonthDate(m1, 12), notes: "", createdAt: now, updatedAt: now },
    { id: "exp-9", userId, categoryId: "cat-exp-shopping", amount: 6400, description: "Winter jacket & shoes", paymentMethod: "Card", date: buildMonthDate(m1, 18), notes: "", createdAt: now, updatedAt: now },
    { id: "exp-10", userId, categoryId: "cat-exp-utilities", amount: 2900, description: "Electricity & water", paymentMethod: "UPI", date: buildMonthDate(m1, 8), notes: "", createdAt: now, updatedAt: now },
    { id: "exp-11", userId, categoryId: "cat-exp-housing", amount: 24000, description: "Apartment rent", paymentMethod: "Bank Transfer", date: buildMonthDate(m2, 2), notes: "", createdAt: now, updatedAt: now },
    { id: "exp-12", userId, categoryId: "cat-exp-food", amount: 7900, description: "Monthly groceries", paymentMethod: "UPI", date: buildMonthDate(m2, 14), notes: "", createdAt: now, updatedAt: now },
    { id: "exp-13", userId, categoryId: "cat-exp-health", amount: 3500, description: "Annual dental checkup", paymentMethod: "Card", date: buildMonthDate(m2, 20), notes: "", createdAt: now, updatedAt: now },
    { id: "exp-14", userId, categoryId: "cat-exp-housing", amount: 24000, description: "Apartment rent", paymentMethod: "Bank Transfer", date: buildMonthDate(m3, 2), notes: "", createdAt: now, updatedAt: now },
    { id: "exp-15", userId, categoryId: "cat-exp-entertainment", amount: 4200, description: "Concert tickets", paymentMethod: "Card", date: buildMonthDate(m3, 19), notes: "", createdAt: now, updatedAt: now },
    { id: "exp-16", userId, categoryId: "cat-exp-housing", amount: 24000, description: "Apartment rent", paymentMethod: "Bank Transfer", date: buildMonthDate(m4, 2), notes: "", createdAt: now, updatedAt: now },
    { id: "exp-17", userId, categoryId: "cat-exp-food", amount: 7400, description: "Groceries", paymentMethod: "UPI", date: buildMonthDate(m4, 15), notes: "", createdAt: now, updatedAt: now },
    { id: "exp-18", userId, categoryId: "cat-exp-housing", amount: 24000, description: "Apartment rent", paymentMethod: "Bank Transfer", date: buildMonthDate(m5, 2), notes: "", createdAt: now, updatedAt: now },
    { id: "exp-19", userId, categoryId: "cat-exp-education", amount: 5500, description: "System design course", paymentMethod: "Card", date: buildMonthDate(m5, 11), notes: "", createdAt: now, updatedAt: now },
  ];

  const income: Income[] = [
    { id: "inc-1", userId, categoryId: "cat-inc-salary", amount: 85000, description: "Monthly salary", date: buildMonthDate(m0, 1), notes: "Primary paycheck", createdAt: now, updatedAt: now },
    { id: "inc-2", userId, categoryId: "cat-inc-freelance", amount: 14500, description: "UI architecture consulting", date: buildMonthDate(m0, 5), notes: "Client invoice #104", createdAt: now, updatedAt: now },
    { id: "inc-3", userId, categoryId: "cat-inc-salary", amount: 85000, description: "Monthly salary", date: buildMonthDate(m1, 1), notes: "", createdAt: now, updatedAt: now },
    { id: "inc-4", userId, categoryId: "cat-inc-investments", amount: 4800, description: "Index fund dividend", date: buildMonthDate(m1, 16), notes: "", createdAt: now, updatedAt: now },
    { id: "inc-5", userId, categoryId: "cat-inc-salary", amount: 85000, description: "Monthly salary", date: buildMonthDate(m2, 1), notes: "", createdAt: now, updatedAt: now },
    { id: "inc-6", userId, categoryId: "cat-inc-freelance", amount: 12000, description: "Web audit", date: buildMonthDate(m2, 22), notes: "", createdAt: now, updatedAt: now },
    { id: "inc-7", userId, categoryId: "cat-inc-salary", amount: 80000, description: "Monthly salary", date: buildMonthDate(m3, 1), notes: "", createdAt: now, updatedAt: now },
    { id: "inc-8", userId, categoryId: "cat-inc-salary", amount: 80000, description: "Monthly salary", date: buildMonthDate(m4, 1), notes: "", createdAt: now, updatedAt: now },
    { id: "inc-9", userId, categoryId: "cat-inc-salary", amount: 80000, description: "Monthly salary", date: buildMonthDate(m5, 1), notes: "", createdAt: now, updatedAt: now },
  ];

  const budgets: Budget[] = [
    { id: "bdg-1", userId, categoryId: "cat-exp-housing", amount: 25000, month: m0, createdAt: now, updatedAt: now },
    { id: "bdg-2", userId, categoryId: "cat-exp-food", amount: 9000, month: m0, createdAt: now, updatedAt: now },
    { id: "bdg-3", userId, categoryId: "cat-exp-transport", amount: 4500, month: m0, createdAt: now, updatedAt: now },
    { id: "bdg-4", userId, categoryId: "cat-exp-utilities", amount: 3000, month: m0, createdAt: now, updatedAt: now },
    { id: "bdg-5", userId, categoryId: "cat-exp-subscriptions", amount: 1200, month: m0, createdAt: now, updatedAt: now },
  ];

  const futureDate1 = getOffsetMonthStart(m0, 6);
  const futureDate2 = getOffsetMonthStart(m0, 3);

  const savingsGoals: SavingsGoal[] = [
    {
      id: "goal-1",
      userId,
      name: "Emergency Fund",
      targetAmount: 300000,
      currentAmount: 195000,
      targetDate: futureDate1,
      color: "#2563eb",
      icon: "ShieldCheck",
      status: "active",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "goal-2",
      userId,
      name: "Japan Autumn Trip",
      targetAmount: 120000,
      currentAmount: 68000,
      targetDate: futureDate2,
      color: "#10b981",
      icon: "Plane",
      status: "active",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "goal-3",
      userId,
      name: "Workstation Upgrade",
      targetAmount: 85000,
      currentAmount: 85000,
      targetDate: m0,
      color: "#8b5cf6",
      icon: "Laptop",
      status: "completed",
      createdAt: now,
      updatedAt: now,
    },
  ];

  const savingsContributions: SavingsContribution[] = [
    { id: "sc-1", goalId: "goal-1", userId, amount: 150000, date: buildMonthDate(m2, 10), notes: "Initial reserve transfer", createdAt: now, updatedAt: now },
    { id: "sc-2", goalId: "goal-1", userId, amount: 45000, date: buildMonthDate(m0, 3), notes: "Monthly top-up", createdAt: now, updatedAt: now },
    { id: "sc-3", goalId: "goal-2", userId, amount: 48000, date: buildMonthDate(m1, 14), notes: "Bonus allocation", createdAt: now, updatedAt: now },
    { id: "sc-4", goalId: "goal-2", userId, amount: 20000, date: buildMonthDate(m0, 5), notes: "Savings transfer", createdAt: now, updatedAt: now },
    { id: "sc-5", goalId: "goal-3", userId, amount: 85000, date: buildMonthDate(m1, 5), notes: "Goal funded", createdAt: now, updatedAt: now },
  ];

  return {
    categories: [],
    expenses,
    income,
    budgets,
    savingsGoals,
    savingsContributions,
  };
}

function createInitialDb(): LocalDatabase {
  const now = new Date().toISOString();
  const seed = createDemoSeedData(DEMO_USER_ID);
  return {
    currentUserId: null,
    resetRequests: {},
    users: {
      [DEMO_USER_ID]: {
        profile: {
          id: DEMO_USER_ID,
          email: "demo@expensetracker.app",
          fullName: "Aarav Mehta",
          createdAt: now,
          updatedAt: now,
        },
        passwordHash: simpleHash("Demo@1234"),
        settings: {
          userId: DEMO_USER_ID,
          currency: "INR",
          theme: "normal",
          emailNotifications: true,
          budgetAlertThreshold: 80,
          createdAt: now,
          updatedAt: now,
        },
        ...seed,
      },
    },
  };
}

function loadDb(): LocalDatabase {
  const raw = readRawStorage(STORAGE_KEY);
  if (!raw) {
    const initial = createInitialDb();
    writeRawStorage(STORAGE_KEY, JSON.stringify(initial));
    return initial;
  }
  try {
    const parsed = JSON.parse(raw) as LocalDatabase;
    if (!parsed || typeof parsed !== "object" || !parsed.users) {
      throw new Error("Invalid local DB");
    }
    return parsed;
  } catch {
    const initial = createInitialDb();
    writeRawStorage(STORAGE_KEY, JSON.stringify(initial));
    return initial;
  }
}

function saveDb(db: LocalDatabase): void {
  writeRawStorage(STORAGE_KEY, JSON.stringify(db));
}

function getUserRecord(db: LocalDatabase, userId: string): StoredUserRecord {
  const record = db.users[userId];
  if (!record) {
    throw new AppError("User account not found.", 404, "USER_NOT_FOUND");
  }
  return record;
}

export class LocalRepository implements FinanceRepository {
  public readonly mode = "local" as const;

  async getSession(): Promise<AuthSession | null> {
    const db = loadDb();
    if (!db.currentUserId) return null;
    const record = db.users[db.currentUserId];
    if (!record) return null;
    return {
      user: record.profile,
      settings: {
        ...record.settings,
        theme: normalizeThemeId(record.settings.theme),
      },
      mode: "local",
    };
  }

  async login(input: LoginInput): Promise<AuthSession> {
    const db = loadDb();
    const emailNormalized = input.email.trim().toLowerCase();
    const match = Object.values(db.users).find(
      (u) => u.profile.email.toLowerCase() === emailNormalized
    );
    if (!match || match.passwordHash !== simpleHash(input.password)) {
      throw new AppError("Invalid email or password.", 401, "INVALID_CREDENTIALS");
    }
    db.currentUserId = match.profile.id;
    saveDb(db);
    return {
      user: match.profile,
      settings: {
        ...match.settings,
        theme: normalizeThemeId(match.settings.theme),
      },
      mode: "local",
    };
  }

  async loginDemo(): Promise<AuthSession> {
    const db = loadDb();
    if (!db.users[DEMO_USER_ID]) {
      const initial = createInitialDb();
      db.users[DEMO_USER_ID] = initial.users[DEMO_USER_ID];
    }
    db.currentUserId = DEMO_USER_ID;
    saveDb(db);
    const demo = db.users[DEMO_USER_ID];
    return {
      user: demo.profile,
      settings: {
        ...demo.settings,
        theme: normalizeThemeId(demo.settings.theme),
      },
      mode: "local",
    };
  }

  async register(
    input: RegisterInput
  ): Promise<{ session: AuthSession | null; requiresEmailConfirmation: boolean }> {
    const db = loadDb();
    const emailNormalized = input.email.trim().toLowerCase();
    const exists = Object.values(db.users).some(
      (u) => u.profile.email.toLowerCase() === emailNormalized
    );
    if (exists) {
      throw new AppError("An account with this email already exists.", 409, "EMAIL_EXISTS");
    }

    const now = new Date().toISOString();
    const userId = generateId("user");
    const newUser: StoredUserRecord = {
      profile: {
        id: userId,
        email: emailNormalized,
        fullName: input.fullName.trim(),
        createdAt: now,
        updatedAt: now,
      },
      passwordHash: simpleHash(input.password),
      settings: {
        userId,
        currency: "INR",
        theme: "normal",
        emailNotifications: true,
        budgetAlertThreshold: 80,
        createdAt: now,
        updatedAt: now,
      },
      categories: [],
      expenses: [],
      income: [],
      budgets: [],
      savingsGoals: [],
      savingsContributions: [],
    };

    db.users[userId] = newUser;
    db.currentUserId = userId;
    saveDb(db);

    return {
      session: {
        user: newUser.profile,
        settings: newUser.settings,
        mode: "local",
      },
      requiresEmailConfirmation: false,
    };
  }

  async logout(): Promise<void> {
    const db = loadDb();
    db.currentUserId = null;
    saveDb(db);
  }

  async requestPasswordReset(email: string): Promise<void> {
    const db = loadDb();
    const emailNormalized = email.trim().toLowerCase();
    const match = Object.values(db.users).find(
      (u) => u.profile.email.toLowerCase() === emailNormalized
    );
    if (match) {
      const token = generateId("reset");
      db.resetRequests[token] = {
        email: emailNormalized,
        token,
        expiresAt: Date.now() + 15 * 60 * 1000,
      };
      saveDb(db);
    }
  }

  async resetPassword(newPassword: string, token?: string): Promise<void> {
    const db = loadDb();
    let targetEmail: string | null = null;

    if (token && db.resetRequests[token]) {
      const req = db.resetRequests[token];
      if (req.expiresAt < Date.now()) {
        delete db.resetRequests[token];
        saveDb(db);
        throw new AppError("Reset token has expired. Please request a new link.", 400, "TOKEN_EXPIRED");
      }
      targetEmail = req.email;
      delete db.resetRequests[token];
    } else {
      const latestReq = Object.values(db.resetRequests).sort((a, b) => b.expiresAt - a.expiresAt)[0];
      if (latestReq && latestReq.expiresAt >= Date.now()) {
        targetEmail = latestReq.email;
        delete db.resetRequests[latestReq.token];
      } else if (db.currentUserId && db.users[db.currentUserId]) {
        targetEmail = db.users[db.currentUserId].profile.email;
      }
    }

    if (!targetEmail) {
      throw new AppError("No active password reset session found.", 400, "RESET_SESSION_MISSING");
    }

    const user = Object.values(db.users).find(
      (u) => u.profile.email.toLowerCase() === targetEmail.toLowerCase()
    );
    if (!user) {
      throw new AppError("Account not found.", 404, "USER_NOT_FOUND");
    }

    user.passwordHash = simpleHash(newPassword);
    user.profile.updatedAt = new Date().toISOString();
    saveDb(db);
  }

  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    const db = loadDb();
    if (!db.currentUserId) {
      throw new AppError("You must be signed in.", 401, "UNAUTHORIZED");
    }
    const user = getUserRecord(db, db.currentUserId);
    if (user.passwordHash !== simpleHash(currentPassword)) {
      throw new AppError("Current password is incorrect.", 400, "INVALID_PASSWORD");
    }
    user.passwordHash = simpleHash(newPassword);
    user.profile.updatedAt = new Date().toISOString();
    saveDb(db);
  }

  async deleteAccount(): Promise<void> {
    const db = loadDb();
    if (!db.currentUserId) {
      throw new AppError("You must be signed in.", 401, "UNAUTHORIZED");
    }
    delete db.users[db.currentUserId];
    db.currentUserId = null;
    saveDb(db);
  }

  async updateProfile(userId: string, input: UpdateProfileInput): Promise<UserProfile> {
    const db = loadDb();
    const user = getUserRecord(db, userId);
    const nextEmail = input.email ? input.email.trim().toLowerCase() : user.profile.email;

    if (nextEmail !== user.profile.email) {
      const taken = Object.values(db.users).some(
        (u) => u.profile.id !== userId && u.profile.email.toLowerCase() === nextEmail
      );
      if (taken) {
        throw new AppError("Email is already in use by another account.", 409, "EMAIL_EXISTS");
      }
    }

    user.profile = {
      ...user.profile,
      fullName: input.fullName.trim(),
      email: nextEmail,
      updatedAt: new Date().toISOString(),
    };
    saveDb(db);
    return user.profile;
  }

  async updateSettings(userId: string, input: UpdateSettingsInput): Promise<UserSettings> {
    const db = loadDb();
    const user = getUserRecord(db, userId);
    user.settings = {
      ...user.settings,
      ...input,
      theme: normalizeThemeId(input.theme ?? user.settings.theme),
      updatedAt: new Date().toISOString(),
    };
    saveDb(db);
    return user.settings;
  }

  async loadUserData(userId: string): Promise<UserFinanceData> {
    const db = loadDb();
    const user = getUserRecord(db, userId);
    return {
      categories: [...SYSTEM_DEFAULT_CATEGORIES, ...user.categories],
      expenses: [...user.expenses].sort((a, b) => b.date.localeCompare(a.date)),
      income: [...user.income].sort((a, b) => b.date.localeCompare(a.date)),
      budgets: [...user.budgets],
      savingsGoals: [...user.savingsGoals],
      savingsContributions: [...user.savingsContributions].sort((a, b) => b.date.localeCompare(a.date)),
    };
  }

  async createCategory(userId: string, input: CreateCategoryInput): Promise<Category> {
    const db = loadDb();
    const user = getUserRecord(db, userId);
    const trimmedName = input.name.trim();
    const allCategories = [...SYSTEM_DEFAULT_CATEGORIES, ...user.categories];
    const duplicate = allCategories.some(
      (c) => c.type === input.type && c.name.toLowerCase() === trimmedName.toLowerCase()
    );
    if (duplicate) {
      throw new AppError(`Category "${trimmedName}" already exists.`, 409, "DUPLICATE_CATEGORY");
    }

    const now = new Date().toISOString();
    const newCat: Category = {
      id: generateId("cat"),
      userId,
      name: trimmedName,
      type: input.type,
      color: input.color,
      icon: input.icon ?? "Tag",
      isDefault: false,
      createdAt: now,
      updatedAt: now,
    };
    user.categories.push(newCat);
    saveDb(db);
    return newCat;
  }

  async deleteCategory(userId: string, categoryId: string): Promise<void> {
    const db = loadDb();
    const user = getUserRecord(db, userId);
    const isDefault = SYSTEM_DEFAULT_CATEGORIES.some((c) => c.id === categoryId);
    if (isDefault) {
      throw new AppError("System default categories cannot be deleted.", 403, "FORBIDDEN");
    }
    const inUse =
      user.expenses.some((e) => e.categoryId === categoryId) ||
      user.income.some((i) => i.categoryId === categoryId) ||
      user.budgets.some((b) => b.categoryId === categoryId);
    if (inUse) {
      throw new AppError(
        "Cannot delete category because it is referenced by existing transactions or budgets.",
        409,
        "CATEGORY_IN_USE"
      );
    }
    user.categories = user.categories.filter((c) => c.id !== categoryId);
    saveDb(db);
  }

  async createExpense(userId: string, input: CreateExpenseInput): Promise<Expense> {
    const db = loadDb();
    const user = getUserRecord(db, userId);
    const now = new Date().toISOString();
    const expense: Expense = {
      id: generateId("exp"),
      userId,
      categoryId: input.categoryId,
      amount: fromCents(toCents(input.amount)),
      description: input.description.trim(),
      paymentMethod: input.paymentMethod,
      date: input.date,
      notes: (input.notes ?? "").trim(),
      createdAt: now,
      updatedAt: now,
    };
    user.expenses.unshift(expense);
    saveDb(db);
    return expense;
  }

  async updateExpense(userId: string, id: string, input: UpdateExpenseInput): Promise<Expense> {
    const db = loadDb();
    const user = getUserRecord(db, userId);
    const idx = user.expenses.findIndex((e) => e.id === id);
    if (idx === -1) throw new AppError("Expense not found.", 404, "NOT_FOUND");
    const existing = user.expenses[idx];
    const updated: Expense = {
      ...existing,
      ...input,
      amount: input.amount !== undefined ? fromCents(toCents(input.amount)) : existing.amount,
      description: input.description !== undefined ? input.description.trim() : existing.description,
      notes: input.notes !== undefined ? input.notes.trim() : existing.notes,
      updatedAt: new Date().toISOString(),
    };
    user.expenses[idx] = updated;
    saveDb(db);
    return updated;
  }

  async deleteExpense(userId: string, id: string): Promise<void> {
    const db = loadDb();
    const user = getUserRecord(db, userId);
    const before = user.expenses.length;
    user.expenses = user.expenses.filter((e) => e.id !== id);
    if (user.expenses.length === before) {
      throw new AppError("Expense not found.", 404, "NOT_FOUND");
    }
    saveDb(db);
  }

  async createIncome(userId: string, input: CreateIncomeInput): Promise<Income> {
    const db = loadDb();
    const user = getUserRecord(db, userId);
    const now = new Date().toISOString();
    const income: Income = {
      id: generateId("inc"),
      userId,
      categoryId: input.categoryId,
      amount: fromCents(toCents(input.amount)),
      description: input.description.trim(),
      date: input.date,
      notes: (input.notes ?? "").trim(),
      createdAt: now,
      updatedAt: now,
    };
    user.income.unshift(income);
    saveDb(db);
    return income;
  }

  async updateIncome(userId: string, id: string, input: UpdateIncomeInput): Promise<Income> {
    const db = loadDb();
    const user = getUserRecord(db, userId);
    const idx = user.income.findIndex((i) => i.id === id);
    if (idx === -1) throw new AppError("Income entry not found.", 404, "NOT_FOUND");
    const existing = user.income[idx];
    const updated: Income = {
      ...existing,
      ...input,
      amount: input.amount !== undefined ? fromCents(toCents(input.amount)) : existing.amount,
      description: input.description !== undefined ? input.description.trim() : existing.description,
      notes: input.notes !== undefined ? input.notes.trim() : existing.notes,
      updatedAt: new Date().toISOString(),
    };
    user.income[idx] = updated;
    saveDb(db);
    return updated;
  }

  async deleteIncome(userId: string, id: string): Promise<void> {
    const db = loadDb();
    const user = getUserRecord(db, userId);
    const before = user.income.length;
    user.income = user.income.filter((i) => i.id !== id);
    if (user.income.length === before) {
      throw new AppError("Income entry not found.", 404, "NOT_FOUND");
    }
    saveDb(db);
  }

  async createBudget(userId: string, input: CreateBudgetInput): Promise<Budget> {
    const db = loadDb();
    const user = getUserRecord(db, userId);
    const normalizedMonth = toMonthStart(input.month);
    const exists = user.budgets.some(
      (b) => b.categoryId === input.categoryId && b.month === normalizedMonth
    );
    if (exists) {
      throw new AppError(
        "A budget for this category and month already exists.",
        409,
        "DUPLICATE_BUDGET"
      );
    }
    const now = new Date().toISOString();
    const budget: Budget = {
      id: generateId("bdg"),
      userId,
      categoryId: input.categoryId,
      amount: fromCents(toCents(input.amount)),
      month: normalizedMonth,
      createdAt: now,
      updatedAt: now,
    };
    user.budgets.push(budget);
    saveDb(db);
    return budget;
  }

  async updateBudget(userId: string, id: string, input: UpdateBudgetInput): Promise<Budget> {
    const db = loadDb();
    const user = getUserRecord(db, userId);
    const idx = user.budgets.findIndex((b) => b.id === id);
    if (idx === -1) throw new AppError("Budget not found.", 404, "NOT_FOUND");
    const existing = user.budgets[idx];
    const nextCategory = input.categoryId ?? existing.categoryId;
    const nextMonth = input.month ? toMonthStart(input.month) : existing.month;

    const conflict = user.budgets.some(
      (b) => b.id !== id && b.categoryId === nextCategory && b.month === nextMonth
    );
    if (conflict) {
      throw new AppError(
        "Another budget already exists for that category and month.",
        409,
        "DUPLICATE_BUDGET"
      );
    }

    const updated: Budget = {
      ...existing,
      categoryId: nextCategory,
      month: nextMonth,
      amount: input.amount !== undefined ? fromCents(toCents(input.amount)) : existing.amount,
      updatedAt: new Date().toISOString(),
    };
    user.budgets[idx] = updated;
    saveDb(db);
    return updated;
  }

  async deleteBudget(userId: string, id: string): Promise<void> {
    const db = loadDb();
    const user = getUserRecord(db, userId);
    const before = user.budgets.length;
    user.budgets = user.budgets.filter((b) => b.id !== id);
    if (user.budgets.length === before) {
      throw new AppError("Budget not found.", 404, "NOT_FOUND");
    }
    saveDb(db);
  }

  async createSavingsGoal(userId: string, input: CreateSavingsGoalInput): Promise<SavingsGoal> {
    const db = loadDb();
    const user = getUserRecord(db, userId);
    const now = new Date().toISOString();
    const initialSaved = fromCents(toCents(input.currentAmount ?? 0));
    const target = fromCents(toCents(input.targetAmount));
    const goalId = generateId("goal");

    const goal: SavingsGoal = {
      id: goalId,
      userId,
      name: input.name.trim(),
      targetAmount: target,
      currentAmount: initialSaved,
      targetDate: input.targetDate,
      color: input.color || "#2563eb",
      icon: input.icon || "Target",
      status: initialSaved >= target ? "completed" : "active",
      createdAt: now,
      updatedAt: now,
    };
    user.savingsGoals.push(goal);

    if (initialSaved > 0) {
      user.savingsContributions.unshift({
        id: generateId("sc"),
        goalId,
        userId,
        amount: initialSaved,
        date: todayISO(),
        notes: "Initial savings balance",
        createdAt: now,
        updatedAt: now,
      });
    }

    saveDb(db);
    return goal;
  }

  async updateSavingsGoal(
    userId: string,
    id: string,
    input: UpdateSavingsGoalInput
  ): Promise<SavingsGoal> {
    const db = loadDb();
    const user = getUserRecord(db, userId);
    const idx = user.savingsGoals.findIndex((g) => g.id === id);
    if (idx === -1) throw new AppError("Savings goal not found.", 404, "NOT_FOUND");
    const existing = user.savingsGoals[idx];
    const nextTarget =
      input.targetAmount !== undefined ? fromCents(toCents(input.targetAmount)) : existing.targetAmount;
    const nextCurrent =
      input.currentAmount !== undefined ? fromCents(toCents(input.currentAmount)) : existing.currentAmount;

    const updated: SavingsGoal = {
      ...existing,
      name: input.name !== undefined ? input.name.trim() : existing.name,
      targetAmount: nextTarget,
      currentAmount: nextCurrent,
      targetDate: input.targetDate ?? existing.targetDate,
      color: input.color ?? existing.color,
      icon: input.icon ?? existing.icon,
      status: nextCurrent >= nextTarget ? "completed" : "active",
      updatedAt: new Date().toISOString(),
    };
    user.savingsGoals[idx] = updated;
    saveDb(db);
    return updated;
  }

  async deleteSavingsGoal(userId: string, id: string): Promise<void> {
    const db = loadDb();
    const user = getUserRecord(db, userId);
    const before = user.savingsGoals.length;
    user.savingsGoals = user.savingsGoals.filter((g) => g.id !== id);
    if (user.savingsGoals.length === before) {
      throw new AppError("Savings goal not found.", 404, "NOT_FOUND");
    }
    user.savingsContributions = user.savingsContributions.filter((c) => c.goalId !== id);
    saveDb(db);
  }

  async addContribution(
    userId: string,
    input: CreateContributionInput
  ): Promise<{ contribution: SavingsContribution; goal: SavingsGoal }> {
    const db = loadDb();
    const user = getUserRecord(db, userId);
    const goalIdx = user.savingsGoals.findIndex((g) => g.id === input.goalId);
    if (goalIdx === -1) throw new AppError("Savings goal not found.", 404, "NOT_FOUND");

    const now = new Date().toISOString();
    const contribution: SavingsContribution = {
      id: generateId("sc"),
      goalId: input.goalId,
      userId,
      amount: fromCents(toCents(input.amount)),
      date: input.date,
      notes: (input.notes ?? "").trim(),
      createdAt: now,
      updatedAt: now,
    };
    user.savingsContributions.unshift(contribution);

    const goal = user.savingsGoals[goalIdx];
    const nextCurrent = fromCents(toCents(goal.currentAmount) + toCents(contribution.amount));
    const updatedGoal: SavingsGoal = {
      ...goal,
      currentAmount: nextCurrent,
      status: nextCurrent >= goal.targetAmount ? "completed" : "active",
      updatedAt: now,
    };
    user.savingsGoals[goalIdx] = updatedGoal;
    saveDb(db);

    return { contribution, goal: updatedGoal };
  }

  async deleteContribution(
    userId: string,
    contributionId: string
  ): Promise<{ goal: SavingsGoal }> {
    const db = loadDb();
    const user = getUserRecord(db, userId);
    const target = user.savingsContributions.find((c) => c.id === contributionId);
    if (!target) throw new AppError("Contribution not found.", 404, "NOT_FOUND");

    user.savingsContributions = user.savingsContributions.filter((c) => c.id !== contributionId);
    const goalIdx = user.savingsGoals.findIndex((g) => g.id === target.goalId);
    if (goalIdx === -1) throw new AppError("Savings goal not found.", 404, "NOT_FOUND");

    const goal = user.savingsGoals[goalIdx];
    const remainingCents = Math.max(0, toCents(goal.currentAmount) - toCents(target.amount));
    const nextCurrent = fromCents(remainingCents);
    const updatedGoal: SavingsGoal = {
      ...goal,
      currentAmount: nextCurrent,
      status: nextCurrent >= goal.targetAmount ? "completed" : "active",
      updatedAt: new Date().toISOString(),
    };
    user.savingsGoals[goalIdx] = updatedGoal;
    saveDb(db);
    return { goal: updatedGoal };
  }

  async exportAllData(userId: string): Promise<FullExportPayload> {
    const db = loadDb();
    const user = getUserRecord(db, userId);
    return {
      exportedAt: new Date().toISOString(),
      profile: user.profile,
      settings: user.settings,
      categories: [...SYSTEM_DEFAULT_CATEGORIES, ...user.categories],
      expenses: user.expenses,
      income: user.income,
      budgets: user.budgets,
      savingsGoals: user.savingsGoals,
      savingsContributions: user.savingsContributions,
    };
  }

  async resetDemoData(userId: string): Promise<UserFinanceData> {
    const db = loadDb();
    const user = getUserRecord(db, userId);
    const seed = createDemoSeedData(userId);
    user.categories = seed.categories;
    user.expenses = seed.expenses;
    user.income = seed.income;
    user.budgets = seed.budgets;
    user.savingsGoals = seed.savingsGoals;
    user.savingsContributions = seed.savingsContributions;
    saveDb(db);
    return this.loadUserData(userId);
  }
}
