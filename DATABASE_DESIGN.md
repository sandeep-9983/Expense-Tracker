# Database Design: Personal Expense Tracker

## Entity Relationship Diagram

```
┌─────────────┐       ┌─────────────┐       ┌─────────────┐
│   users     │       │  categories │       │  expenses   │
├─────────────┤       ├─────────────┤       ├─────────────┤
│ id (PK)     │◄──────│ id (PK)     │◄──────│ id (PK)     │
│ email       │       │ user_id(FK) │       │ user_id(FK) │
│ name        │       │ name        │       │ category_id │
│ currency    │       │ icon        │       │ amount      │
│ created_at  │       │ color       │       │ description │
│ updated_at  │       │ type        │       │ date        │
└─────────────┘       │ is_default  │       │ created_at  │
                      └─────────────┘       │ updated_at  │
                                            └─────────────┘
┌─────────────┐       ┌─────────────┐       ┌─────────────┐
│ income_     │       │   income    │       │  budgets    │
│ sources     │       ├─────────────┤       ├─────────────┤
├─────────────┤       │ id (PK)     │       │ id (PK)     │
│ id (PK)     │◄──────│ user_id(FK) │       │ user_id(FK) │
│ user_id(FK) │       │ source_id   │       │ category_id │
│ name        │       │ amount      │       │ amount      │
│ icon        │       │ description │       │ spent       │
│ color       │       │ date        │       │ month       │
│ is_default  │       │ created_at  │       │ created_at  │
└─────────────┘       │ updated_at  │       │ updated_at  │
                      └─────────────┘       └─────────────┘
                                               
┌─────────────────┐
│  savings_goals  │
├─────────────────┤
│ id (PK)         │
│ user_id (FK)    │
│ name            │
│ target_amount   │
│ current_amount  │
│ target_date     │
│ color           │
│ icon            │
│ created_at      │
│ updated_at      │
└─────────────────┘
```

## Table Definitions

### 1. users (extends auth.users)
```sql
-- Profile table extending Supabase auth.users
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  name TEXT NOT NULL,
  currency TEXT NOT NULL DEFAULT 'INR' CHECK (currency IN ('INR', 'USD', 'EUR')),
  theme TEXT NOT NULL DEFAULT 'system' CHECK (theme IN ('system', 'light', 'dark')),
  email_notifications BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Trigger to auto-create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, name)
  VALUES (NEW.id, NEW.email, NEW.raw_user_meta_data->>'name');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
```

### 2. categories
```sql
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  icon TEXT NOT NULL,
  color TEXT NOT NULL DEFAULT '#6366f1',
  type TEXT NOT NULL CHECK (type IN ('expense', 'income')),
  is_default BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  
  UNIQUE(user_id, name, type)
);

-- Default categories inserted via migration
INSERT INTO categories (name, icon, color, type, is_default) VALUES
  -- Expense categories
  ('Housing', 'Home', '#3b82f6', 'expense', TRUE),
  ('Food & Dining', 'UtensilsCrossed', '#10b981', 'expense', TRUE),
  ('Transportation', 'Car', '#f59e0b', 'expense', TRUE),
  ('Utilities', 'Zap', '#ef4444', 'expense', TRUE),
  ('Entertainment', 'Film', '#8b5cf6', 'expense', TRUE),
  ('Shopping', 'ShoppingBag', '#ec4899', 'expense', TRUE),
  ('Healthcare', 'HeartPulse', '#06b6d4', 'expense', TRUE),
  ('Education', 'GraduationCap', '#84cc16', 'expense', TRUE),
  ('Other', 'MoreHorizontal', '#6b7280', 'expense', TRUE),
  -- Income categories
  ('Salary', 'Briefcase', '#3b82f6', 'income', TRUE),
  ('Freelance', 'Laptop', '#10b981', 'income', TRUE),
  ('Investments', 'TrendingUp', '#f59e0b', 'income', TRUE),
  ('Gifts', 'Gift', '#8b5cf6', 'income', TRUE),
  ('Other Income', 'PlusCircle', '#6b7280', 'income', TRUE);
```

### 3. expenses
```sql
CREATE TABLE expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  category_id UUID NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  amount DECIMAL(12, 2) NOT NULL CHECK (amount > 0),
  description TEXT,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_expenses_user_id ON expenses(user_id);
CREATE INDEX idx_expenses_category_id ON expenses(category_id);
CREATE INDEX idx_expenses_date ON expenses(date DESC);
CREATE INDEX idx_expenses_user_date ON expenses(user_id, date DESC);

-- Updated at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_expenses_updated_at
  BEFORE UPDATE ON expenses
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```

### 4. income_sources
```sql
CREATE TABLE income_sources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  icon TEXT NOT NULL,
  color TEXT NOT NULL DEFAULT '#10b981',
  is_default BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  
  UNIQUE(user_id, name)
);
```

### 5. income
```sql
CREATE TABLE income (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  source_id UUID NOT NULL REFERENCES income_sources(id) ON DELETE RESTRICT,
  amount DECIMAL(12, 2) NOT NULL CHECK (amount > 0),
  description TEXT,
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_income_user_id ON income(user_id);
CREATE INDEX idx_income_source_id ON income(source_id);
CREATE INDEX idx_income_date ON income(date DESC);
CREATE INDEX idx_income_user_date ON income(user_id, date DESC);

CREATE TRIGGER update_income_updated_at
  BEFORE UPDATE ON income
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```

### 6. budgets
```sql
CREATE TABLE budgets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  category_id UUID NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  amount DECIMAL(12, 2) NOT NULL CHECK (amount > 0),
  spent DECIMAL(12, 2) NOT NULL DEFAULT 0 CHECK (spent >= 0),
  month DATE NOT NULL, -- First day of month (e.g., '2024-12-01')
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  
  UNIQUE(user_id, category_id, month)
);

-- Indexes
CREATE INDEX idx_budgets_user_id ON budgets(user_id);
CREATE INDEX idx_budgets_month ON budgets(month);
CREATE INDEX idx_budgets_user_month ON budgets(user_id, month);

CREATE TRIGGER update_budgets_updated_at
  BEFORE UPDATE ON budgets
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```

### 7. savings_goals
```sql
CREATE TABLE savings_goals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  target_amount DECIMAL(12, 2) NOT NULL CHECK (target_amount > 0),
  current_amount DECIMAL(12, 2) NOT NULL DEFAULT 0 CHECK (current_amount >= 0),
  target_date DATE NOT NULL,
  color TEXT NOT NULL DEFAULT '#3b82f6',
  icon TEXT NOT NULL DEFAULT 'Target',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_savings_goals_user_id ON savings_goals(user_id);
CREATE INDEX idx_savings_goals_target_date ON savings_goals(target_date);

CREATE TRIGGER update_savings_goals_updated_at
  BEFORE UPDATE ON savings_goals
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
```

## Row Level Security (RLS) Policies

```sql
-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE income_sources ENABLE ROW LEVEL SECURITY;
ALTER TABLE income ENABLE ROW LEVEL SECURITY;
ALTER TABLE budgets ENABLE ROW LEVEL SECURITY;
ALTER TABLE savings_goals ENABLE ROW LEVEL SECURITY;

-- Profiles: Users can read/update own profile
CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

-- Categories: Users can read all defaults + own custom
CREATE POLICY "Users can view categories" ON categories
  FOR SELECT USING (is_default = TRUE OR user_id = auth.uid());

CREATE POLICY "Users can create own categories" ON categories
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own categories" ON categories
  FOR UPDATE USING (user_id = auth.uid());

CREATE POLICY "Users can delete own categories" ON categories
  FOR DELETE USING (user_id = auth.uid());

-- Expenses: Full CRUD for own data
CREATE POLICY "Users can view own expenses" ON expenses
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can create own expenses" ON expenses
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own expenses" ON expenses
  FOR UPDATE USING (user_id = auth.uid());

CREATE POLICY "Users can delete own expenses" ON expenses
  FOR DELETE USING (user_id = auth.uid());

-- Income Sources
CREATE POLICY "Users can view income sources" ON income_sources
  FOR SELECT USING (is_default = TRUE OR user_id = auth.uid());

CREATE POLICY "Users can manage own income sources" ON income_sources
  FOR ALL USING (user_id = auth.uid());

-- Income
CREATE POLICY "Users can view own income" ON income
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can manage own income" ON income
  FOR ALL USING (user_id = auth.uid());

-- Budgets
CREATE POLICY "Users can view own budgets" ON budgets
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can manage own budgets" ON budgets
  FOR ALL USING (user_id = auth.uid());

-- Savings Goals
CREATE POLICY "Users can view own savings goals" ON savings_goals
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can manage own savings goals" ON savings_goals
  FOR ALL USING (user_id = auth.uid());
```

## Helper Functions

```sql
-- Get monthly expense total for budget tracking
CREATE OR REPLACE FUNCTION get_monthly_expense_total(
  p_user_id UUID,
  p_category_id UUID,
  p_month DATE
) RETURNS DECIMAL(12, 2) AS $$
DECLARE
  v_total DECIMAL(12, 2);
BEGIN
  SELECT COALESCE(SUM(amount), 0)
  INTO v_total
  FROM expenses
  WHERE user_id = p_user_id
    AND category_id = p_category_id
    AND date >= p_month
    AND date < p_month + INTERVAL '1 month';
  
  RETURN v_total;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Update budget spent amount
CREATE OR REPLACE FUNCTION update_budget_spent()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE budgets
    SET spent = spent + NEW.amount,
        updated_at = NOW()
    WHERE user_id = NEW.user_id
      AND category_id = NEW.category_id
      AND month = DATE_TRUNC('month', NEW.date)::DATE;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE budgets
    SET spent = spent - OLD.amount,
        updated_at = NOW()
    WHERE user_id = OLD.user_id
      AND category_id = OLD.category_id
      AND month = DATE_TRUNC('month', OLD.date)::DATE;
  ELSIF TG_OP = 'UPDATE' THEN
    UPDATE budgets
    SET spent = spent - OLD.amount + NEW.amount,
        updated_at = NOW()
    WHERE user_id = NEW.user_id
      AND category_id = NEW.category_id
      AND month = DATE_TRUNC('month', NEW.date)::DATE;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_budget_spent
  AFTER INSERT OR UPDATE OR DELETE ON expenses
  FOR EACH ROW EXECUTE FUNCTION update_budget_spent();

-- Dashboard summary view
CREATE VIEW dashboard_summary AS
SELECT
  u.id AS user_id,
  COALESCE(SUM(CASE WHEN t.type = 'income' THEN t.amount END), 0) AS total_income,
  COALESCE(SUM(CASE WHEN t.type = 'expense' THEN t.amount END), 0) AS total_expenses,
  COALESCE(SUM(CASE WHEN t.type = 'income' THEN t.amount END), 0) -
  COALESCE(SUM(CASE WHEN t.type = 'expense' THEN t.amount END), 0) AS balance,
  CASE 
    WHEN COALESCE(SUM(CASE WHEN t.type = 'income' THEN t.amount END), 0) > 0
    THEN ROUND(
      (COALESCE(SUM(CASE WHEN t.type = 'income' THEN t.amount END), 0) -
       COALESCE(SUM(CASE WHEN t.type = 'expense' THEN t.amount END), 0)) /
      COALESCE(SUM(CASE WHEN t.type = 'income' THEN t.amount END), 0) * 100, 1)
    ELSE 0
  END AS savings_rate
FROM auth.users u
LEFT JOIN (
  SELECT user_id, amount, 'income' AS type FROM income
  UNION ALL
  SELECT user_id, amount, 'expense' AS type FROM expenses
) t ON u.id = t.user_id
GROUP BY u.id;
```

## Migration Strategy

### Migration Files (supabase/migrations/)
```
001_initial_schema.sql        -- Core tables, indexes, RLS
002_default_categories.sql    -- Seed default categories
003_default_income_sources.sql -- Seed default income sources
004_triggers_functions.sql    -- Triggers, helper functions
005_views.sql                 -- Materialized views
006_rls_policies.sql          -- Additional RLS policies
```

### Running Migrations
```bash
# Local development
supabase db reset

# Production
supabase db push
```

## Data Types Mapping

| PostgreSQL | TypeScript | Notes |
|------------|------------|-------|
| UUID | string | UUID v4 |
| TEXT | string | Variable length |
| DECIMAL(12,2) | number | Currency amounts |
| DATE | string | ISO 8601 date |
| TIMESTAMPTZ | string | ISO 8601 datetime |
| BOOLEAN | boolean | true/false |

## Query Patterns

### Monthly Summary (Dashboard)
```sql
SELECT 
  DATE_TRUNC('month', date) AS month,
  SUM(CASE WHEN type = 'income' THEN amount END) AS income,
  SUM(CASE WHEN type = 'expense' THEN amount END) AS expenses
FROM (
  SELECT user_id, amount, date, 'income' AS type FROM income
  UNION ALL
  SELECT user_id, amount, date, 'expense' AS type FROM expenses
) t
WHERE user_id = $1
  AND date >= $2
  AND date < $3
GROUP BY DATE_TRUNC('month', date)
ORDER BY month;
```

### Category Breakdown
```sql
SELECT 
  c.name,
  c.color,
  COALESCE(SUM(e.amount), 0) AS total
FROM expenses e
JOIN categories c ON e.category_id = c.id
WHERE e.user_id = $1
  AND e.date >= $2
  AND e.date < $3
GROUP BY c.id, c.name, c.color
ORDER BY total DESC;
```

## Backup & Recovery
- Point-in-time recovery (Supabase managed)
- Daily automated backups
- Manual backup before schema changes
- RLS policies protect data integrity