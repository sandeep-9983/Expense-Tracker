-- 003_indexes_and_constraints.sql
-- Data integrity constraints, unique indexes, query indexes, and security-invoker views

-- Settings constraints
ALTER TABLE public.user_settings
  ADD CONSTRAINT chk_user_settings_currency CHECK (currency IN ('INR', 'USD', 'EUR')),
  ADD CONSTRAINT chk_user_settings_theme CHECK (theme IN ('system', 'light', 'dark')),
  ADD CONSTRAINT chk_user_settings_threshold CHECK (budget_alert_threshold BETWEEN 50 AND 100);

-- Categories constraints & partial unique indexes
ALTER TABLE public.categories
  ADD CONSTRAINT chk_categories_type CHECK (type IN ('expense', 'income')),
  ADD CONSTRAINT chk_categories_name_nonempty CHECK (LENGTH(TRIM(name)) > 0),
  ADD CONSTRAINT chk_categories_owner CHECK (
    (is_default = TRUE AND user_id IS NULL) OR
    (is_default = FALSE AND user_id IS NOT NULL)
  );

CREATE UNIQUE INDEX IF NOT EXISTS uq_categories_default_name_type
  ON public.categories (LOWER(name), type)
  WHERE is_default = TRUE;

CREATE UNIQUE INDEX IF NOT EXISTS uq_categories_user_name_type
  ON public.categories (user_id, LOWER(name), type)
  WHERE user_id IS NOT NULL;

-- Expenses constraints & indexes
ALTER TABLE public.expenses
  ADD CONSTRAINT chk_expenses_amount_positive CHECK (amount > 0),
  ADD CONSTRAINT chk_expenses_description_nonempty CHECK (LENGTH(TRIM(description)) > 0),
  ADD CONSTRAINT chk_expenses_payment_method CHECK (
    payment_method IN ('UPI', 'Card', 'Bank Transfer', 'Cash', 'Wallet', 'Other')
  );

CREATE INDEX IF NOT EXISTS idx_expenses_user_date
  ON public.expenses (user_id, date DESC);

CREATE INDEX IF NOT EXISTS idx_expenses_user_category_date
  ON public.expenses (user_id, category_id, date DESC);

CREATE INDEX IF NOT EXISTS idx_expenses_user_payment_method
  ON public.expenses (user_id, payment_method);

-- Income constraints & indexes
ALTER TABLE public.income
  ADD CONSTRAINT chk_income_amount_positive CHECK (amount > 0),
  ADD CONSTRAINT chk_income_description_nonempty CHECK (LENGTH(TRIM(description)) > 0);

CREATE INDEX IF NOT EXISTS idx_income_user_date
  ON public.income (user_id, date DESC);

CREATE INDEX IF NOT EXISTS idx_income_user_category_date
  ON public.income (user_id, category_id, date DESC);

-- Budgets constraints & indexes
ALTER TABLE public.budgets
  ADD CONSTRAINT chk_budgets_amount_positive CHECK (amount > 0),
  ADD CONSTRAINT chk_budgets_month_first_day CHECK (month = DATE_TRUNC('month', month)::DATE),
  ADD CONSTRAINT uq_budgets_user_category_month UNIQUE (user_id, category_id, month);

CREATE INDEX IF NOT EXISTS idx_budgets_user_month
  ON public.budgets (user_id, month DESC);

-- Savings goals constraints & indexes
ALTER TABLE public.savings_goals
  ADD CONSTRAINT chk_savings_goals_name_nonempty CHECK (LENGTH(TRIM(name)) > 0),
  ADD CONSTRAINT chk_savings_goals_target_positive CHECK (target_amount > 0),
  ADD CONSTRAINT chk_savings_goals_current_nonnegative CHECK (current_amount >= 0),
  ADD CONSTRAINT chk_savings_goals_status CHECK (status IN ('active', 'completed'));

CREATE INDEX IF NOT EXISTS idx_savings_goals_user_target_date
  ON public.savings_goals (user_id, target_date ASC);

-- Savings contributions constraints & indexes
ALTER TABLE public.savings_contributions
  ADD CONSTRAINT chk_savings_contributions_amount_positive CHECK (amount > 0);

CREATE INDEX IF NOT EXISTS idx_savings_contributions_goal_date
  ON public.savings_contributions (goal_id, date DESC);

CREATE INDEX IF NOT EXISTS idx_savings_contributions_user_date
  ON public.savings_contributions (user_id, date DESC);

-- Real-time budget utilization view (inherits caller's RLS via security_invoker)
CREATE OR REPLACE VIEW public.budget_utilization_view
WITH (security_invoker = true) AS
SELECT
  b.id,
  b.user_id,
  b.category_id,
  c.name AS category_name,
  c.color AS category_color,
  b.month,
  b.amount AS budget_limit,
  COALESCE(SUM(e.amount), 0)::NUMERIC(12, 2) AS spent,
  GREATEST(b.amount - COALESCE(SUM(e.amount), 0), 0)::NUMERIC(12, 2) AS remaining,
  CASE
    WHEN b.amount > 0 THEN ROUND((COALESCE(SUM(e.amount), 0) / b.amount) * 100, 1)
    ELSE 0
  END AS usage_percentage
FROM public.budgets b
JOIN public.categories c ON c.id = b.category_id
LEFT JOIN public.expenses e
  ON e.user_id = b.user_id
  AND e.category_id = b.category_id
  AND e.date >= b.month
  AND e.date < (b.month + INTERVAL '1 month')::DATE
GROUP BY b.id, b.user_id, b.category_id, c.name, c.color, b.month, b.amount;
