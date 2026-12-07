# Project Architecture: Personal Expense Tracker

## 1. System Overview

The Personal Expense Tracker is a full-stack React + TypeScript SPA backed by Supabase (PostgreSQL, GoTrue Auth, and Row Level Security). To support seamless development and verification before live Supabase credentials are supplied, the service layer automatically selects between:

- **Supabase Mode** (`VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY` or `VITE_SUPABASE_PUBLISHABLE_KEY` configured): All auth, CRUD, and queries execute against Supabase Auth and PostgreSQL with RLS enforcement.
- **Local Development Mode** (no credentials configured): Uses a deterministic, user-isolated `localStorage` repository implementing the exact same async repository contract, realistic seed data, and full persistence across reloads.

---

## 2. Directory Structure

```text
expense-tracker/
├── supabase/
│   └── migrations/
│       ├── 001_initial_schema.sql          # 8 core tables & triggers
│       ├── 002_rls_policies.sql            # Row Level Security policies
│       ├── 003_indexes_and_constraints.sql # Indexes, checks, helper functions
│       └── 004_seed_categories.sql         # Default expense & income categories
├── src/
│   ├── components/
│   │   ├── charts/                         # Reusable Recharts components
│   │   ├── forms/                          # Expense, Income, Budget, Savings, Category modals
│   │   ├── layout/                         # MainLayout, AuthLayout, Sidebar, Header
│   │   └── ui/                             # Atomic design system primitives
│   ├── context/
│   │   ├── AuthContext.tsx                 # Auth session, login/register/reset/logout
│   │   ├── FinanceContext.tsx              # Unified financial state & mutations
│   │   └── ThemeContext.tsx                # Light / Dark / System theme engine
│   ├── hooks/                              # Reusable hooks (useCurrency, useDebounce, etc.)
│   ├── lib/
│   │   ├── supabase.ts                     # Safe conditional Supabase client
│   │   └── utils.ts                        # Class merge & formatting helpers
│   ├── pages/
│   │   ├── auth/                           # Login, Register, ForgotPassword, ResetPassword
│   │   ├── dashboard/                      # Financial overview & live summaries
│   │   ├── expenses/                       # Expense CRUD, search, filters, sort, pagination
│   │   ├── income/                         # Income CRUD, search, filters, sort, pagination
│   │   ├── budgets/                        # Monthly category budgets & alerts
│   │   ├── savings/                        # Savings goals & contributions
│   │   ├── analytics/                      # Trends, comparisons, reports & export
│   │   └── settings/                       # Profile, preferences, categories, security, export
│   ├── services/
│   │   ├── repository.ts                   # Repository interface
│   │   ├── localRepository.ts              # LocalStorage-backed repository
│   │   ├── supabaseRepository.ts           # Supabase PostgreSQL + Auth repository
│   │   ├── authService.ts                  # Auth operations
│   │   ├── financeService.ts               # Domain operations & validation
│   │   └── exportService.ts                # CSV & JSON data export
│   ├── types/
│   │   └── index.ts                        # Complete domain & DTO TypeScript definitions
│   └── utils/
│       ├── finance.ts                      # Integer-cent financial calculation engine
│       └── date.ts                         # Timezone-safe YYYY-MM-DD & YYYY-MM helpers
└── tests/                                  # Unit & integration tests (node:test)
```

---

## 3. Database Schema (Supabase PostgreSQL)

All monetary columns use `NUMERIC(12, 2)` (never floating-point types). Every user-owned table includes `user_id` referencing `auth.users(id) ON DELETE CASCADE`, `created_at`, `updated_at`, and strict RLS policies (`auth.uid() = user_id`).

1. **`profiles`** — Extends `auth.users` (`id`, `email`, `full_name`, `avatar_url`). Auto-created on signup via trigger.
2. **`user_settings`** — Per-user preferences (`user_id`, `currency`, `theme`, `email_notifications`, `budget_alert_threshold`). Auto-created on signup via trigger.
3. **`categories`** — Expense and income categories (`id`, `user_id` nullable for defaults, `name`, `icon`, `color`, `type`, `is_default`).
4. **`expenses`** — Expense transactions (`id`, `user_id`, `category_id`, `amount`, `description`, `payment_method`, `date`, `notes`).
5. **`income`** — Income transactions (`id`, `user_id`, `category_id`, `amount`, `description`, `date`, `notes`).
6. **`budgets`** — Monthly category limits (`id`, `user_id`, `category_id`, `amount`, `month` `YYYY-MM-01`). Actual spending is computed dynamically from `expenses` so edits/deletes/month changes never go stale.
7. **`savings_goals`** — Financial targets (`id`, `user_id`, `name`, `target_amount`, `current_amount`, `target_date`, `color`, `icon`, `status`).
8. **`savings_contributions`** — Contributions toward goals (`id`, `goal_id`, `user_id`, `amount`, `date`, `notes`) with a trigger atomically updating `savings_goals.current_amount` and `status`.

---

## 4. Financial Business Logic

All arithmetic in `src/utils/finance.ts` converts monetary values to integer minor units (cents/paise) before summing or subtracting, preventing IEEE 754 floating-point drift:

- **Total Balance** = `Total Income - Total Expenses`
- **Monthly Net Savings** = `Monthly Income - Monthly Expenses`
- **Savings Rate (%)** = `Monthly Income > 0 ? round((Monthly Net Savings / Monthly Income) * 100, 1) : 0`
- **Budget Spent** = Sum of non-deleted `expenses` matching `category_id` within `month` (`YYYY-MM`)
- **Budget Remaining** = `Budget Limit - Budget Spent` (clamped at `0` for display of remaining headroom, with explicit over-budget amount shown when `Spent > Limit`)
- **Available Monthly Budget** = `Total Budgeted (month) - Total Spent on Budgeted Categories (month)`
- **Budget Usage (%)** = `Budget Limit > 0 ? round((Budget Spent / Budget Limit) * 100, 1) : 0`
- **Savings Progress (%)** = `Target Amount > 0 ? round((Current Savings / Target Amount) * 100, 1) : 0`

---

## 5. Security Architecture

- **No Service Role Key in Browser:** Only `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (or `VITE_SUPABASE_PUBLISHABLE_KEY`) are referenced in frontend code.
- **Route Guards:** `ProtectedRoute` and `PublicRoute` enforce authentication state from `AuthContext`.
- **RLS Isolation:** Every table in `002_rls_policies.sql` restricts `SELECT`, `INSERT`, `UPDATE`, and `DELETE` to `auth.uid() = user_id` (plus read-only access to `is_default = TRUE` system categories).
- **Input Validation:** Zod schemas validate all forms client-side, and `financeService` + PostgreSQL `CHECK` constraints enforce data integrity.
