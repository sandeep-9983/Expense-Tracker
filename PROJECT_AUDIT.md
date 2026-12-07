# Project Audit: Personal Expense Tracker

**Audit Date:** 2026-12-07  
**Project Root:** `expense-tracker/`

---

## 1. Technology Stack & Dependencies Discovered

- **Frontend Framework:** React `19.3.1` with TypeScript `~7.0.2` and Vite `8.4.0`
- **Styling:** Tailwind CSS `4.3.5` (`@tailwindcss/vite` / `@import "tailwindcss"` + `@theme` design tokens in `src/index.css`), `clsx`, `tailwind-merge`
- **Routing:** `react-router-dom` `7.18.7`
- **Forms & Validation:** `react-hook-form` `7.93.0`, `@hookform/resolvers` `7.0.12`, `zod` `4.6.7`
- **Charts & Icons:** `recharts` `3.11.3`, `lucide-react` `1.88.0`, `date-fns` `4.4.0`
- **Backend / Database SDK:** `@supabase/supabase-js` `2.120.0`
- **Linting:** `oxlint` `1.94.0`
- **Backend Server:** None (architecture is a React SPA integrated directly with Supabase Auth, PostgreSQL, and Row Level Security as documented in `ARCHITECTURE.md` and `DATABASE_DESIGN.md`).

---

## 2. What Already Exists & Works

- **Base Configuration:** Vite (`vite.config.ts`), TypeScript (`tsconfig.json`, `tsconfig.app.json`), Tailwind v4 tokens (`src/index.css`), `.oxlintrc.json`, `.env.example`, `.gitignore`.
- **Base UI Primitives (`src/components/ui/`):**
  - `Button.tsx`, `Card.tsx`, `Badge.tsx`, `Input.tsx`, `Select.tsx`, `Dialog.tsx` (+ `AlertDialog`), `DropdownMenu.tsx`, `Table.tsx`, `Form.tsx`, `Toast.tsx`.
- **Layout Shell (`src/components/layout/`):**
  - `AuthLayout.tsx`, `MainLayout.tsx` (includes `Alt+D/E/I/B/S/A/T` keyboard shortcuts), `Sidebar.tsx`, `Header.tsx`.
- **Domain Types & Utilities:**
  - `src/types/index.ts` defines core interfaces (`User`, `Category`, `Expense`, `Income`, `Budget`, `SavingsGoal`, etc.).
  - `src/lib/utils.ts` provides `cn`, `formatCurrency`, `formatNumber`.
- **Page Scaffolds (`src/pages/`):**
  - `LoginPage.tsx`, `RegisterPage.tsx`, `DashboardPage.tsx`, `ExpensesPage.tsx`, `IncomePage.tsx`, `BudgetsPage.tsx`, `SavingsPage.tsx`, `AnalyticsPage.tsx`, `SettingsPage.tsx`.
- **Design Documentation:**
  - `PROJECT_PLAN.md`, `ARCHITECTURE.md`, `DATABASE_DESIGN.md`.

---

## 3. Incomplete Implementations, Broken Functionality & Bugs Found

### A. Build & Compilation Failures
`npm run build` (`tsc -b && vite build`) currently **fails with 9 TypeScript errors** across 3 files:
1. `src/components/forms/ExpenseFormDialog.tsx`:
   - Uses Zod v3 `required_error` parameter unsupported in Zod v4.
   - `z.coerce.number()` produces `unknown` input type incompatible with `zodResolver` and `useForm<ExpenseForm>`.
   - Unused `formatCurrency` import (`TS6133`).
2. `src/pages/dashboard/DashboardPage.tsx`:
   - Unused `useState` and `useEffect` imports (`TS6192`).
3. `src/pages/income/IncomePage.tsx`:
   - `z.coerce.number().default(0)` causes `unknown` input type mismatch with `zodResolver`.

### B. Runtime & Architectural Gaps
1. **Supabase Client Crash Risk (`src/lib/supabase.ts`):**
   - Calls `createClient("", "")` unconditionally when `.env` is missing, which throws `supabaseUrl is required` at runtime.
2. **Authentication & Route Protection (`src/App.tsx`, `src/pages/auth/`):**
   - `ProtectedRoute` and `PublicRoute` hardcode `const isAuthenticated = true;`.
   - `LoginPage` and `RegisterPage` only simulate a 1-second delay and redirect without any session state.
   - Missing `ForgotPasswordPage` and `ResetPasswordPage` (linked from `LoginPage`).
   - No `AuthContext` or user session persistence.
3. **Empty Application Layers:**
   - `src/services/`, `src/context/`, `src/hooks/`, `src/utils/`, and `src/components/charts/` are completely empty.
   - `supabase/migrations/` and `SUPABASE_SETUP.md` do not exist yet.
4. **Disconnected Mock Data:**
   - Every page uses isolated hardcoded `mock*` arrays. Adding/editing/deleting an expense does not update Dashboard totals, Budget spent amounts, or Analytics charts.
5. **Layout & Navigation Bugs:**
   - `MainLayout.tsx` has `lg:ml-64` and `Header.tsx` inside it also has `lg:ml-64` (double left margin on desktop).
   - `Header.tsx` hardcodes `<h1>Dashboard</h1>` for all routes and has non-functional notification/user menu buttons.
   - `Sidebar.tsx` hardcodes "John Doe", leaves `DropdownMenuRoot` content always visible (ignores `open` state), and has non-functional menu items.
   - Mobile sidebar stays open after route navigation.
6. **Page-Specific Gaps & Bugs:**
   - **DashboardPage:** Static stats, missing available budget, monthly savings, income vs expense chart, spending trends, budget progress, and savings progress.
   - **ExpensesPage:** Edit button opens blank add dialog; missing Edit/View Details, Payment Method, Notes, date range filter, sorting, pagination, and double-toast bug (`ExpenseFormDialog` + `ExpensesPage` both call `toast.success`).
   - **IncomePage:** Edit button is non-functional; missing Edit/View Details, Notes, date filter, sorting, pagination; Cancel button lacks `type="button"`.
   - **BudgetsPage:** Uses `window.confirm` and `×` text for delete; no Edit budget, no month selector, `spent` is hardcoded to `0` on creation instead of tracking actual expenses.
   - **SavingsPage:** No Edit goal, no Add Contribution or contribution history; color buttons lack `type="button"` (clicking color submits form); progress bar passes hex color to `className` instead of inline `style`; uses `window.confirm`.
   - **AnalyticsPage:** Static charts; time period `Select` is unwired; missing savings trend chart, custom date range, dynamic currency formatting (`₹` hardcoded), and report summary/export.
   - **SettingsPage:** Completely non-functional static inputs, toggles, and buttons; no theme switching (dark mode), no live currency switching, no category management, no password change, no data export.

---

## 4. Preservation & Integration Plan

1. **Preserve** the React 19 + TypeScript + Vite 8 + Tailwind v4 + React Hook Form + Zod v4 + Recharts + Supabase JS stack without unnecessary dependencies.
2. **Fix** all TypeScript errors, layout bugs, and UI primitive issues (`Toast.tsx` fast-refresh warning, `Select` controlled value support).
3. **Implement** `supabase/migrations/` (8 tables + triggers + indexes + RLS + seed categories) and `SUPABASE_SETUP.md`.
4. **Implement** a dual-mode repository/service layer (`supabaseRepository` when `.env` credentials exist, `localRepository` backed by `localStorage` for immediate local operation until Supabase credentials are provided) plus integer-cent financial calculation utilities (`src/utils/finance.ts`).
5. **Complete** all frontend pages, forms, charts, contexts (`AuthContext`, `FinanceContext`, `ThemeContext`), and responsive UX polish.
6. **Verify** with automated unit/integration tests (`node --test`), `npm run lint`, `npm run build`, and live UI/browser verification.
