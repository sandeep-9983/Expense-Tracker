import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Menu,
  Bell,
  ChevronDown,
  LogOut,
  User,
  Settings,
  Sun,
  Moon,
  AlertTriangle,
  Search,
  ArrowUpRight,
  ArrowDownRight,
  X,
} from "lucide-react";
import { Button } from "../ui/Button";
import { useAuth, useCurrency, useFinance, useTheme } from "../../hooks/useAppHooks";
import { toast } from "../ui/toastStore";
import { cn } from "../../lib/utils";
import { computeUnifiedTransactions } from "../../utils/finance";
import { formatDisplayDate } from "../../utils/date";

interface HeaderProps {
  onMenuClick: () => void;
}

const ROUTE_TITLES: Record<string, { title: string; subtitle: string }> = {
  "/": { title: "Dashboard", subtitle: "Your personal finance overview" },
  "/expenses": { title: "Expenses", subtitle: "Track and categorize daily spending" },
  "/income": { title: "Income", subtitle: "Manage earnings and income streams" },
  "/budgets": { title: "Budgets", subtitle: "Monthly category limits & alerts" },
  "/savings": { title: "Savings Goals", subtitle: "Track targets and contributions" },
  "/analytics": { title: "Analytics", subtitle: "Cash flow, trends & financial reports" },
  "/settings": { title: "Settings", subtitle: "Profile, currency, theme & security" },
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0 || !parts[0]) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function Header({ onMenuClick }: HeaderProps) {
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);

  const notifRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  const location = useLocation();
  const navigate = useNavigate();
  const { session, logout, updateSettings } = useAuth();
  const { budgetAlerts, expenses, income, categories } = useFinance();
  const { resolvedTheme, setTheme } = useTheme();
  const { format } = useCurrency();

  const meta = ROUTE_TITLES[location.pathname] ?? ROUTE_TITLES["/"];
  const fullName = session?.user.fullName || "User";
  const email = session?.user.email || "";

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return computeUnifiedTransactions(expenses, income, categories)
      .filter(
        (t) =>
          t.description.toLowerCase().includes(q) ||
          t.categoryName.toLowerCase().includes(q) ||
          t.notes.toLowerCase().includes(q) ||
          (t.paymentMethod && t.paymentMethod.toLowerCase().includes(q))
      )
      .slice(0, 6);
  }, [searchQuery, expenses, income, categories]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifications(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setShowUserMenu(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setShowNotifications(false);
        setShowUserMenu(false);
        setSearchOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const handleToggleTheme = async () => {
    const next = resolvedTheme === "dark" ? "light" : "dark";
    setTheme(next);
    if (session) {
      try {
        await updateSettings({ theme: next });
      } catch {
        // Local theme already applied
      }
    }
  };

  const handleSignOut = async () => {
    setShowUserMenu(false);
    await logout();
    toast.info("Signed out", "You have been signed out safely.");
    navigate("/login");
  };

  return (
    <header className="sticky top-0 z-30 h-[72px] bg-bg/90 dark:bg-bg/90 backdrop-blur-md border-b border-border/80 flex items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
      {/* Left: Mobile Menu + Current Page Title */}
      <div className="flex items-center gap-3 min-w-0">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="lg:hidden h-9 w-9 p-0 rounded-xl"
          onClick={onMenuClick}
          aria-label="Toggle menu"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </Button>
        <div className="min-w-0">
          <h1 className="text-lg sm:text-xl font-bold text-text font-heading truncate leading-tight">
            {meta.title}
          </h1>
          <p className="text-xs text-muted hidden sm:block truncate">{meta.subtitle}</p>
        </div>
      </div>

      {/* Right: Global Search + Theme + Alerts + Profile */}
      <div className="flex items-center gap-2 sm:gap-2.5">
        {/* Global Search */}
        <div className="relative hidden md:block w-60 lg:w-72" ref={searchRef}>
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onFocus={() => setSearchOpen(true)}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setSearchOpen(true);
            }}
            placeholder="Search transactions..."
            aria-label="Global transaction search"
            className="w-full h-10 rounded-[12px] border border-border bg-surface text-text pl-10 pr-8 text-sm placeholder:text-muted focus:border-primary dark:focus:border-accent focus:outline-none focus:ring-2 focus:ring-primary/15 transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSearchOpen(false);
              }}
              aria-label="Clear global search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-muted hover:text-text"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}

          {searchOpen && searchQuery.trim().length > 0 && (
            <div className="absolute right-0 top-full mt-2 w-80 rounded-[16px] border border-border bg-surface shadow-lg py-2 z-50 animate-in">
              <div className="px-3.5 py-1.5 border-b border-border flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                  Matching Transactions
                </span>
                <span className="text-[11px] font-medium text-text-secondary">
                  {searchResults.length} shown
                </span>
              </div>
              {searchResults.length === 0 ? (
                <p className="px-4 py-4 text-sm text-muted text-center">
                  No matching expenses or income.
                </p>
              ) : (
                <div className="max-h-72 overflow-y-auto divide-y divide-border/70">
                  {searchResults.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setSearchOpen(false);
                        setSearchQuery("");
                        navigate(item.type === "income" ? "/income" : "/expenses");
                      }}
                      className="w-full text-left px-3.5 py-2.5 hover:bg-surface-subtle transition-colors flex items-center justify-between gap-2.5 cursor-pointer"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className={cn(
                            "h-7 w-7 rounded-lg flex items-center justify-center flex-shrink-0",
                            item.type === "income"
                              ? "bg-success-light text-success"
                              : "bg-danger-light text-danger"
                          )}
                        >
                          {item.type === "income" ? (
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          ) : (
                            <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-text truncate">
                            {item.description}
                          </p>
                          <p className="text-[11px] text-muted truncate">
                            {item.categoryName} · {formatDisplayDate(item.date)}
                          </p>
                        </div>
                      </div>
                      <span
                        className={cn(
                          "text-xs font-bold tabular-nums flex-shrink-0",
                          item.type === "income" ? "text-success" : "text-danger"
                        )}
                      >
                        {item.type === "income" ? "+" : "-"}
                        {format(item.amount)}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Theme Toggle */}
        <button
          type="button"
          onClick={handleToggleTheme}
          aria-label={resolvedTheme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          title={resolvedTheme === "dark" ? "Light mode" : "Dark mode"}
          className="h-10 w-10 rounded-[12px] border border-border bg-surface flex items-center justify-center text-text-secondary hover:text-text hover:bg-surface-subtle transition-colors cursor-pointer"
        >
          {resolvedTheme === "dark" ? (
            <Sun className="h-4 w-4 text-[#F2F5F3]" aria-hidden="true" />
          ) : (
            <Moon className="h-4 w-4 text-[#073B32]" aria-hidden="true" />
          )}
        </button>

        {/* Budget Alert Bell */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => setShowNotifications((v) => !v)}
            aria-label="Budget alerts and notifications"
            aria-expanded={showNotifications}
            className="relative h-10 w-10 rounded-[12px] border border-border bg-surface flex items-center justify-center text-text-secondary hover:text-text hover:bg-surface-subtle transition-colors cursor-pointer"
          >
            <Bell className="h-4 w-4" aria-hidden="true" />
            {budgetAlerts.length > 0 && (
              <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-danger ring-2 ring-surface" />
            )}
          </button>
          {showNotifications && (
            <div className="absolute right-0 top-full mt-2 w-80 bg-surface rounded-[16px] border border-border shadow-lg py-2 z-50 animate-in">
              <div className="px-4 py-2 border-b border-border flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                  Budget Alerts
                </span>
                <span className="text-xs font-semibold text-[#073B32] dark:text-[#F2F5F3]">
                  {budgetAlerts.length} active
                </span>
              </div>
              {budgetAlerts.length === 0 ? (
                <p className="px-4 py-5 text-sm text-text-secondary text-center">
                  All budgets are within healthy limits.
                </p>
              ) : (
                <div className="max-h-72 overflow-y-auto divide-y divide-border/70">
                  {budgetAlerts.map((alert) => (
                    <button
                      type="button"
                      key={alert.budgetId}
                      onClick={() => {
                        setShowNotifications(false);
                        navigate("/budgets");
                      }}
                      className="w-full text-left px-4 py-3 hover:bg-surface-subtle transition-colors flex items-start gap-2.5 cursor-pointer"
                    >
                      <AlertTriangle
                        className={cn(
                          "h-4 w-4 mt-0.5 flex-shrink-0",
                          alert.status === "over_budget" ? "text-danger" : "text-warning"
                        )}
                        aria-hidden="true"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-text truncate">
                          {alert.categoryName} ({alert.percentage.toFixed(0)}%)
                        </p>
                        <p className="text-xs text-text-secondary tabular-nums">
                          {format(alert.spent)} spent of {format(alert.limit)}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* User Profile Dropdown */}
        <div className="relative" ref={userMenuRef}>
          <button
            type="button"
            onClick={() => setShowUserMenu((v) => !v)}
            aria-label="User menu"
            aria-expanded={showUserMenu}
            className="h-10 flex items-center gap-2 pl-1.5 pr-2.5 rounded-[12px] border border-border bg-surface hover:bg-surface-subtle transition-colors cursor-pointer"
          >
            <div className="h-7 w-7 rounded-full bg-[#A7E86D] text-[#073B32] flex items-center justify-center text-[11px] font-bold font-heading">
              {getInitials(fullName)}
            </div>
            <span className="hidden md:inline text-sm font-semibold text-text max-w-[120px] truncate">
              {fullName}
            </span>
            <ChevronDown className="h-3.5 w-3.5 text-muted hidden sm:block" aria-hidden="true" />
          </button>
          {showUserMenu && (
            <div className="absolute right-0 top-full mt-2 w-56 bg-surface rounded-[16px] border border-border shadow-lg py-1.5 z-50 animate-in">
              <div className="px-4 py-2.5 border-b border-border">
                <p className="text-sm font-semibold text-text truncate">{fullName}</p>
                <p className="text-xs text-muted truncate">{email}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowUserMenu(false);
                  navigate("/settings");
                }}
                className="flex w-full items-center gap-2.5 px-4 py-2 text-sm text-text-secondary hover:bg-surface-subtle hover:text-text cursor-pointer"
              >
                <User className="h-4 w-4" aria-hidden="true" />
                Profile
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowUserMenu(false);
                  navigate("/settings");
                }}
                className="flex w-full items-center gap-2.5 px-4 py-2 text-sm text-text-secondary hover:bg-surface-subtle hover:text-text cursor-pointer"
              >
                <Settings className="h-4 w-4" aria-hidden="true" />
                Settings
              </button>
              <hr className="my-1 border-border" />
              <button
                type="button"
                onClick={() => void handleSignOut()}
                className="flex w-full items-center gap-2.5 px-4 py-2 text-sm font-medium text-danger hover:bg-danger-light cursor-pointer"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
