import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { LocalRepository } from "../src/services/localRepository.ts";
import { createFinanceService } from "../src/services/financeService.ts";

describe("LocalRepository & FinanceService integration", () => {
  it("supports auth, user isolation, CRUD, budgets, savings contributions, and reset", async () => {
    const repo = new LocalRepository();
    const service = createFinanceService(() => repo);

    // Register User A
    const regA = await repo.register({
      fullName: "Alice Tester",
      email: `alice-${Date.now()}@example.com`,
      password: "Password123!",
    });
    assert.ok(regA.session);
    const userAId = regA.session.user.id;

    // Create expense & verify duplicate prevention
    const exp1 = await service.createExpense(
      userAId,
      {
        categoryId: "cat-exp-food",
        amount: 450.75,
        description: "Organic market",
        paymentMethod: "UPI",
        date: "2026-12-07",
        notes: "Weekly fruit & veg",
      },
      []
    );
    assert.equal(exp1.amount, 450.75);

    await assert.rejects(
      () =>
        service.createExpense(
          userAId,
          {
            categoryId: "cat-exp-food",
            amount: 450.75,
            description: "Organic market",
            paymentMethod: "UPI",
            date: "2026-12-07",
          },
          [exp1]
        ),
      /duplicate expense/i
    );

    // Update expense
    const updatedExp = await service.updateExpense(userAId, exp1.id, { amount: 500 });
    assert.equal(updatedExp.amount, 500);

    // Create income
    const inc1 = await service.createIncome(userAId, {
      categoryId: "cat-inc-salary",
      amount: 10000,
      description: "Salary",
      date: "2026-12-01",
    });
    assert.equal(inc1.amount, 10000);

    // Budget creation & duplicate month/category conflict
    const bdg = await service.createBudget(userAId, {
      categoryId: "cat-exp-food",
      amount: 2000,
      month: "2026-12-01",
    });
    assert.equal(bdg.month, "2026-12-01");

    await assert.rejects(
      () =>
        service.createBudget(userAId, {
          categoryId: "cat-exp-food",
          amount: 3000,
          month: "2026-12-15",
        }),
      /already exists/i
    );

    // Savings goal + contributions auto-completion
    const goal = await service.createSavingsGoal(userAId, {
      name: "Emergency Reserve",
      targetAmount: 1000,
      currentAmount: 400,
      targetDate: "2027-01-01",
      color: "#2563eb",
    });
    assert.equal(goal.status, "active");

    const afterContrib = await service.addContribution(userAId, {
      goalId: goal.id,
      amount: 600,
      date: "2026-12-07",
      notes: "Final deposit",
    });
    assert.equal(afterContrib.goal.currentAmount, 1000);
    assert.equal(afterContrib.goal.status, "completed");

    const afterRollback = await service.deleteContribution(userAId, afterContrib.contribution.id);
    assert.equal(afterRollback.goal.currentAmount, 400);
    assert.equal(afterRollback.goal.status, "active");

    // Custom category guard when in use
    const customCat = await service.createCategory(userAId, {
      name: "Pet Care",
      type: "expense",
      color: "#ec4899",
    });
    await service.createExpense(userAId, {
      categoryId: customCat.id,
      amount: 300,
      description: "Vet visit",
      paymentMethod: "Card",
      date: "2026-12-06",
    });
    await assert.rejects(() => service.deleteCategory(userAId, customCat.id), /in use|referenced/i);

    // Register User B and verify strict isolation
    await repo.logout();
    const regB = await repo.register({
      fullName: "Bob Tester",
      email: `bob-${Date.now()}@example.com`,
      password: "Password123!",
    });
    const userBData = await service.loadUserData(regB.session!.user.id);
    assert.equal(userBData.expenses.length, 0);
    assert.equal(userBData.income.length, 0);
    assert.equal(userBData.budgets.length, 0);
    assert.equal(userBData.savingsGoals.length, 0);

    // Demo login & password reset flow
    await repo.logout();
    const demoSession = await repo.loginDemo();
    assert.equal(demoSession.user.email, "demo@expensetracker.app");

    await repo.requestPasswordReset(regA.session.user.email);
    await repo.resetPassword("NewPass@2026");
    const reloggedA = await repo.login({
      email: regA.session.user.email,
      password: "NewPass@2026",
    });
    assert.equal(reloggedA.user.id, userAId);
    assert.equal(reloggedA.settings.theme, "normal");

    // Theme preference persistence across all 5 themes
    for (const themeId of ["ghost", "ghibli", "normal", "anime", "motivation"] as const) {
      const updatedSettings = await repo.updateSettings(userAId, { theme: themeId });
      assert.equal(updatedSettings.theme, themeId);
      const sessionAfterReload = await repo.getSession();
      assert.equal(sessionAfterReload?.settings.theme, themeId);
    }
  });
});
