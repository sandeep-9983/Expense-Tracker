import { Outlet } from "react-router-dom";
import { TrendingUp } from "lucide-react";

const CURRENT_YEAR = new Date().getFullYear();

export function AuthLayout() {
  return (
    <div className="min-h-screen bg-bg flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md">
        <div className="text-center mb-7">
          <div className="inline-flex items-center justify-center h-12 w-12 rounded-[14px] bg-[#073B32] text-[#A7E86D] shadow-sm mb-3.5">
            <TrendingUp className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-bold text-text font-heading">ExpenseTracker</h1>
          <p className="text-sm text-muted mt-1">Minimalist personal finance &amp; wealth clarity</p>
        </div>
        <div className="rounded-[20px] border border-border bg-surface p-6 sm:p-7 shadow-md">
          <Outlet />
        </div>
        <p className="text-center text-xs text-muted mt-6">
          &copy; {CURRENT_YEAR} ExpenseTracker. All rights reserved.
        </p>
      </div>
    </div>
  );
}
