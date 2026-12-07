-- 004_seed_categories.sql
-- Default expense and income categories (idempotent)

INSERT INTO public.categories (user_id, name, icon, color, type, is_default)
VALUES
  -- Default Expense Categories
  (NULL, 'Housing', 'Home', '#2563eb', 'expense', TRUE),
  (NULL, 'Food & Dining', 'UtensilsCrossed', '#10b981', 'expense', TRUE),
  (NULL, 'Transportation', 'Car', '#f59e0b', 'expense', TRUE),
  (NULL, 'Utilities', 'Zap', '#ef4444', 'expense', TRUE),
  (NULL, 'Healthcare', 'HeartPulse', '#06b6d4', 'expense', TRUE),
  (NULL, 'Entertainment', 'Film', '#8b5cf6', 'expense', TRUE),
  (NULL, 'Shopping', 'ShoppingBag', '#ec4899', 'expense', TRUE),
  (NULL, 'Education', 'GraduationCap', '#84cc16', 'expense', TRUE),
  (NULL, 'Subscriptions', 'Repeat', '#6366f1', 'expense', TRUE),
  (NULL, 'Other', 'MoreHorizontal', '#64748b', 'expense', TRUE),

  -- Default Income Categories
  (NULL, 'Salary', 'Briefcase', '#16a34a', 'income', TRUE),
  (NULL, 'Freelance', 'Laptop', '#0ea5e9', 'income', TRUE),
  (NULL, 'Investments', 'TrendingUp', '#f59e0b', 'income', TRUE),
  (NULL, 'Business', 'Building2', '#6366f1', 'income', TRUE),
  (NULL, 'Gifts', 'Gift', '#8b5cf6', 'income', TRUE),
  (NULL, 'Other Income', 'PlusCircle', '#64748b', 'income', TRUE)
ON CONFLICT DO NOTHING;
