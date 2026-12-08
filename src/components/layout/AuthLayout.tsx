import { Outlet } from "react-router-dom";
import { ThemeBackdrop, ThemeBrandEmblem } from "../theme/ThemeScenery";
import { ThemeSwitcherPopover } from "../theme/ThemeSwitcher";

const CURRENT_YEAR = new Date().getFullYear();

export function AuthLayout() {
  return (
    <div className="min-h-screen bg-bg text-text relative flex items-center justify-center p-4 sm:p-6">
      <ThemeBackdrop variant="auth" />

      {/* Top-right Theme Switcher on Auth Pages */}
      <div className="fixed top-4 right-4 z-30">
        <ThemeSwitcherPopover />
      </div>

      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-7">
          <div className="inline-flex mb-3.5">
            <ThemeBrandEmblem size="lg" />
          </div>
          <h1 className="text-2xl font-bold text-text font-heading">ExpenseTracker</h1>
          <p className="text-sm text-muted mt-1">Minimalist personal finance &amp; wealth clarity</p>
        </div>
        <div className="rounded-[20px] border border-border bg-surface/95 backdrop-blur-sm p-6 sm:p-7 shadow-md">
          <Outlet />
        </div>
        <p className="text-center text-xs text-muted mt-6">
          &copy; {CURRENT_YEAR} ExpenseTracker. All rights reserved.
        </p>
      </div>
    </div>
  );
}
