# Supabase Setup Guide

Follow these steps to connect the Personal Expense Tracker to your own Supabase project.

> **Note:** Until you add your Supabase credentials, the application automatically runs in **Local Development Mode** using browser `localStorage` persistence so every feature works end-to-end without external credentials.

---

## 1. Create a Supabase Project

1. Sign in to [Supabase](https://supabase.com/dashboard).
2. Click **New Project**.
3. Choose your organization, enter a project name (e.g., `expense-tracker`), set a strong database password, and select a region close to you.
4. Wait ~1–2 minutes for PostgreSQL and Auth provisioning to complete.

---

## 2. Obtain Your Project URL and Public Key

1. Open your Supabase project dashboard.
2. Navigate to **Project Settings** (gear icon) → **API** (or **Data API** / **API Keys**).
3. Copy:
   - **Project URL** (looks like `https://xxxxxxxxxxxx.supabase.co`)
   - **anon / public key** (or **Publishable key** `sb_publishable_...`)

> **Security Warning:** Never place `service_role` or secret keys inside `.env` or any `VITE_*` frontend variable. Browser code only needs the public anon/publishable key because Row Level Security (RLS) enforces all access control in PostgreSQL.

---

## 3. Configure Environment Variables

1. In `expense-tracker/`, copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Update `.env` with your project credentials:
   ```env
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-or-publishable-key
   ```
3. Restart the Vite development server (`npm run dev`) so Vite reloads the new environment variables.

---

## 4. Execute the SQL Migration Scripts

Run the four migration scripts **in exact numerical order** inside the Supabase **SQL Editor** (`SQL Editor → New Query`):

1. `supabase/migrations/001_initial_schema.sql` — Creates all 8 tables (`profiles`, `user_settings`, `categories`, `expenses`, `income`, `budgets`, `savings_goals`, `savings_contributions`), `updated_at` triggers, the `handle_new_user` signup trigger, and the `sync_savings_goal_progress` trigger.
2. `supabase/migrations/002_rls_policies.sql` — Enables Row Level Security and creates strict per-user policies across all 8 tables.
3. `supabase/migrations/003_indexes_and_constraints.sql` — Adds `CHECK` constraints, partial unique indexes, query performance indexes, and `budget_utilization_view`.
4. `supabase/migrations/004_seed_categories.sql` — Seeds default expense and income categories.

Alternatively, if using the Supabase CLI:
```bash
supabase link --project-ref your-project-ref
supabase db push
```

---

## 5. Enable Authentication & Redirect URLs

1. In the Supabase Dashboard, go to **Authentication → Providers** and ensure **Email** is enabled.
2. Go to **Authentication → URL Configuration**:
   - Set **Site URL** to `http://localhost:5173` (or your production URL).
   - Add Redirect URLs:
     - `http://localhost:5173/reset-password`
     - `http://localhost:5173/`
3. (Optional) Under **Authentication → Providers → Email**, disable "Confirm email" during local testing if you want immediate sign-in after registration without checking an inbox.

---

## 6. Verify Database Connectivity

1. Start the app:
   ```bash
   npm run dev
   ```
2. Open the Login page — the mode banner will switch from **Local Demo Mode** to **Supabase Connected** automatically once valid credentials are present in `.env`.
3. Register a new account via `/register`.
4. In the Supabase Dashboard:
   - Check **Authentication → Users** to confirm your user was created.
   - Check **Table Editor → profiles** and **user_settings** to verify the `handle_new_user` trigger populated both rows.
   - Add an expense, income, budget, and savings goal in the app and verify rows appear under your `user_id` in **Table Editor**.
