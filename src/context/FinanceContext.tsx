import { useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { financeService } from "../services/financeService";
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
import { getCurrentMonthStart, toYearMonth } from "../utils/date";
import {
  computeBudgetAlerts,
  computeBudgetsWithProgress,
  computeDashboardSummary,
} from "../utils/finance";
import { AuthContext } from "./authContextValue";
import { FinanceContext } from "./financeContextValue";

export function FinanceProvider({ children }: { children: ReactNode }) {
  const auth = useContext(AuthContext);
  const userId = auth?.session?.user.id ?? null;
  const alertThreshold = auth?.session?.settings.budgetAlertThreshold ?? 80;

  const [categories, setCategories] = useState<Category[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [income, setIncome] = useState<Income[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [savingsGoals, setSavingsGoals] = useState<SavingsGoal[]>([]);
  const [savingsContributions, setSavingsContributions] = useState<SavingsContribution[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refreshData = useCallback(async () => {
    if (!userId) {
      setCategories([]);
      setExpenses([]);
      setIncome([]);
      setBudgets([]);
      setSavingsGoals([]);
      setSavingsContributions([]);
      setError(null);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const data = await financeService.loadUserData(userId);
      setCategories(data.categories);
      setExpenses(data.expenses);
      setIncome(data.income);
      setBudgets(data.budgets);
      setSavingsGoals(data.savingsGoals);
      setSavingsContributions(data.savingsContributions);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load financial data.");
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    let active = true;
    const syncInitial = async () => {
      await Promise.resolve();
      if (active) {
        await refreshData();
      }
    };
    void syncInitial();
    return () => {
      active = false;
    };
  }, [refreshData]);

  const expenseCategories = useMemo(
    () => categories.filter((c) => c.type === "expense"),
    [categories]
  );

  const incomeCategories = useMemo(
    () => categories.filter((c) => c.type === "income"),
    [categories]
  );

  const budgetsWithProgress = useMemo(
    () => computeBudgetsWithProgress(budgets, expenses, categories, alertThreshold),
    [budgets, expenses, categories, alertThreshold]
  );

  const currentMonthYm = toYearMonth(getCurrentMonthStart());
  const budgetAlerts = useMemo(
    () =>
      computeBudgetAlerts(
        budgetsWithProgress.filter((b) => toYearMonth(b.month) === currentMonthYm)
      ),
    [budgetsWithProgress, currentMonthYm]
  );

  const summary = useMemo(
    () =>
      computeDashboardSummary(
        expenses,
        income,
        budgets,
        savingsGoals,
        categories,
        getCurrentMonthStart(),
        alertThreshold
      ),
    [expenses, income, budgets, savingsGoals, categories, alertThreshold]
  );

  const requireUserId = () => {
    if (!userId) throw new Error("You must be signed in to perform this action.");
    return userId;
  };

  const createCategory = async (input: CreateCategoryInput) => {
    const uid = requireUserId();
    const created = await financeService.createCategory(uid, input);
    setCategories((prev) => [...prev, created]);
    return created;
  };

  const deleteCategory = async (categoryId: string) => {
    const uid = requireUserId();
    await financeService.deleteCategory(uid, categoryId);
    setCategories((prev) => prev.filter((c) => c.id !== categoryId));
  };

  const createExpense = async (input: CreateExpenseInput) => {
    const uid = requireUserId();
    const created = await financeService.createExpense(uid, input, expenses);
    setExpenses((prev) => [created, ...prev].sort((a, b) => b.date.localeCompare(a.date)));
    return created;
  };

  const updateExpense = async (id: string, input: UpdateExpenseInput) => {
    const uid = requireUserId();
    const updated = await financeService.updateExpense(uid, id, input);
    setExpenses((prev) =>
      prev.map((e) => (e.id === id ? updated : e)).sort((a, b) => b.date.localeCompare(a.date))
    );
    return updated;
  };

  const deleteExpense = async (id: string) => {
    const uid = requireUserId();
    await financeService.deleteExpense(uid, id);
    setExpenses((prev) => prev.filter((e) => e.id !== id));
  };

  const createIncome = async (input: CreateIncomeInput) => {
    const uid = requireUserId();
    const created = await financeService.createIncome(uid, input, income);
    setIncome((prev) => [created, ...prev].sort((a, b) => b.date.localeCompare(a.date)));
    return created;
  };

  const updateIncome = async (id: string, input: UpdateIncomeInput) => {
    const uid = requireUserId();
    const updated = await financeService.updateIncome(uid, id, input);
    setIncome((prev) =>
      prev.map((i) => (i.id === id ? updated : i)).sort((a, b) => b.date.localeCompare(a.date))
    );
    return updated;
  };

  const deleteIncome = async (id: string) => {
    const uid = requireUserId();
    await financeService.deleteIncome(uid, id);
    setIncome((prev) => prev.filter((i) => i.id !== id));
  };

  const createBudget = async (input: CreateBudgetInput) => {
    const uid = requireUserId();
    const created = await financeService.createBudget(uid, input);
    setBudgets((prev) => [...prev, created]);
    return created;
  };

  const updateBudget = async (id: string, input: UpdateBudgetInput) => {
    const uid = requireUserId();
    const updated = await financeService.updateBudget(uid, id, input);
    setBudgets((prev) => prev.map((b) => (b.id === id ? updated : b)));
    return updated;
  };

  const deleteBudget = async (id: string) => {
    const uid = requireUserId();
    await financeService.deleteBudget(uid, id);
    setBudgets((prev) => prev.filter((b) => b.id !== id));
  };

  const createSavingsGoal = async (input: CreateSavingsGoalInput) => {
    const uid = requireUserId();
    const created = await financeService.createSavingsGoal(uid, input);
    await refreshData();
    return created;
  };

  const updateSavingsGoal = async (id: string, input: UpdateSavingsGoalInput) => {
    const uid = requireUserId();
    const updated = await financeService.updateSavingsGoal(uid, id, input);
    setSavingsGoals((prev) => prev.map((g) => (g.id === id ? updated : g)));
    return updated;
  };

  const deleteSavingsGoal = async (id: string) => {
    const uid = requireUserId();
    await financeService.deleteSavingsGoal(uid, id);
    setSavingsGoals((prev) => prev.filter((g) => g.id !== id));
    setSavingsContributions((prev) => prev.filter((c) => c.goalId !== id));
  };

  const addContribution = async (input: CreateContributionInput) => {
    const uid = requireUserId();
    const { contribution, goal } = await financeService.addContribution(uid, input);
    setSavingsContributions((prev) =>
      [contribution, ...prev].sort((a, b) => b.date.localeCompare(a.date))
    );
    setSavingsGoals((prev) => prev.map((g) => (g.id === goal.id ? goal : g)));
  };

  const deleteContribution = async (contributionId: string) => {
    const uid = requireUserId();
    const { goal } = await financeService.deleteContribution(uid, contributionId);
    setSavingsContributions((prev) => prev.filter((c) => c.id !== contributionId));
    setSavingsGoals((prev) => prev.map((g) => (g.id === goal.id ? goal : g)));
  };

  const resetDemoData = async () => {
    const uid = requireUserId();
    const data = await financeService.resetDemoData(uid);
    setCategories(data.categories);
    setExpenses(data.expenses);
    setIncome(data.income);
    setBudgets(data.budgets);
    setSavingsGoals(data.savingsGoals);
    setSavingsContributions(data.savingsContributions);
  };

  return (
    <FinanceContext.Provider
      value={{
        categories,
        expenseCategories,
        incomeCategories,
        expenses,
        income,
        budgets,
        budgetsWithProgress,
        budgetAlerts,
        savingsGoals,
        savingsContributions,
        summary,
        isLoading,
        error,
        refreshData,
        createCategory,
        deleteCategory,
        createExpense,
        updateExpense,
        deleteExpense,
        createIncome,
        updateIncome,
        deleteIncome,
        createBudget,
        updateBudget,
        deleteBudget,
        createSavingsGoal,
        updateSavingsGoal,
        deleteSavingsGoal,
        addContribution,
        deleteContribution,
        resetDemoData,
      }}
    >
      {children}
    </FinanceContext.Provider>
  );
}
