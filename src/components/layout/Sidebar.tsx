import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { cn } from "../../lib/utils";
import {
  LayoutDashboard,
  Receipt,
  Wallet,
  Target,
  PiggyBank,
  BarChart3,
  Settings,
  User,
  LogOut,
  X,
  TrendingUp,
  ChevronUp,
} from "lucide-react";
import { DropdownMenuRoot, DropdownMenuItem, DropdownMenuSeparator } from "../ui/DropdownMenu";
import { useAuth } from "../../hooks/useAppHooks";
import { toast } from "../ui/toastStore";

const navigation = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Expenses", href: "/expenses", icon: Receipt },
  { name: "Income", href: "/income", icon: Wallet },
  { name: "Budgets", href: "/budgets", icon: Target },
  { name: "Savings", href: "/savings", icon: PiggyBank },
  { name: "Analytics", href: "/analytics", icon: BarChart3 },
  { name: "Settings", href: "/settings", icon: Settings },
];

interface SidebarProps {
  onNavigate?: () => void;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0 || !parts[0]) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function Sidebar({ onNavigate }: SidebarProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { session, mode, logout } = useAuth();

  const fullName = session?.user.fullName || "User";
  const email = session?.user.email || "";

  const handleSignOut = async () => {
    try {
      await logout();
      toast.info("Signed out", "Your session has been closed.");
      navigate("/login");
    } catch {
      toast.error("Sign out failed", "Please try again.");
    }
  };

  return (
    <aside className="w-64 h-full bg-surface border-r border-border flex flex-col select-none">
      {/* Brand Header */}
      <div className="flex h-[72px] items-center justify-between px-5 border-b border-border/70">
        <NavLink
          to="/"
          onClick={onNavigate}
          className="flex items-center gap-3 group"
        >
          <div className="h-9 w-9 rounded-[12px] bg-[#073B32] text-[#A7E86D] flex items-center justify-center shadow-sm transition-transform duration-150 group-hover:scale-105">
            <TrendingUp className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <span className="block text-[17px] font-bold text-text font-heading leading-tight tracking-tight">
              ExpenseTracker
            </span>
            <span className="block text-[11px] font-medium text-muted">
              Personal Finance
            </span>
          </div>
        </NavLink>
        {onNavigate && (
          <button
            type="button"
            onClick={onNavigate}
            className="lg:hidden p-1.5 rounded-xl text-muted hover:text-text hover:bg-surface-subtle transition-colors"
            aria-label="Close sidebar"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Navigation Links */}
      <nav
        className="flex-1 px-3.5 py-5 space-y-1.5 overflow-y-auto scrollbar-thin"
        role="navigation"
        aria-label="Main navigation"
      >
        <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-text-tertiary">
          Menu
        </p>
        {navigation.map((item) => {
          const isActive =
            location.pathname === item.href ||
            (item.href !== "/" && location.pathname.startsWith(item.href));

          return (
            <NavLink
              key={item.name}
              to={item.href}
              onClick={onNavigate}
              className={() =>
                cn(
                  "flex items-center justify-between gap-3 rounded-[13px] px-3.5 py-2.5 text-sm font-medium transition-all duration-150",
                  isActive
                    ? "bg-[#073B32] dark:bg-[#145949] text-white shadow-sm"
                    : "text-[#104C3E] dark:text-muted hover:bg-primary-light/70 hover:text-[#073B32] dark:hover:text-text"
                )
              }
              aria-current={isActive ? "page" : undefined}
            >
              <div className="flex items-center gap-3">
                <item.icon
                  className={cn(
                    "h-[18px] w-[18px] flex-shrink-0 transition-colors",
                    isActive ? "text-white" : "text-[#104C3E] dark:text-muted"
                  )}
                  aria-hidden="true"
                />
                <span className={cn(isActive && "font-semibold")}>{item.name}</span>
              </div>
              {isActive && (
                <span className="h-1.5 w-1.5 rounded-full bg-[#A7E86D]" aria-hidden="true" />
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Workspace Mode Indicator */}
      <div className="px-4 pb-3">
        <div className="flex items-center justify-between gap-2 rounded-[12px] border border-border bg-surface-subtle/70 px-3 py-2 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className={cn(
                "h-2 w-2 rounded-full flex-shrink-0",
                mode === "supabase" ? "bg-success" : "bg-accent"
              )}
            />
            <span className="truncate font-medium text-text-secondary">
              {mode === "supabase" ? "Supabase Connected" : "Local Demo Mode"}
            </span>
          </div>
        </div>
      </div>

      {/* User Profile Card */}
      <div className="p-3.5 border-t border-border/80">
        <DropdownMenuRoot>
          {({ open, onOpenChange, triggerRef, contentRef }) => (
            <div className="relative">
              <button
                type="button"
                ref={triggerRef}
                onClick={() => onOpenChange(!open)}
                className="flex w-full items-center gap-3 px-2.5 py-2 rounded-[14px] text-sm transition-colors hover:bg-surface-subtle cursor-pointer"
                aria-expanded={open}
                aria-haspopup="true"
              >
                <div className="h-9 w-9 rounded-full bg-[#A7E86D] text-[#073B32] flex items-center justify-center flex-shrink-0 text-xs font-bold font-heading">
                  {getInitials(fullName)}
                </div>
                <div className="flex-1 min-w-0 text-left">
                  <p className="font-semibold text-text truncate text-sm">{fullName}</p>
                  <p className="text-xs text-muted truncate">{email}</p>
                </div>
                <ChevronUp
                  className={cn(
                    "h-4 w-4 text-muted transition-transform duration-150",
                    open ? "rotate-180" : ""
                  )}
                  aria-hidden="true"
                />
              </button>

              {open && (
                <div
                  ref={contentRef}
                  className="absolute left-0 right-0 bottom-full mb-2 z-50 rounded-[14px] border border-border bg-surface py-1.5 shadow-lg animate-in"
                  role="menu"
                >
                  <DropdownMenuItem
                    icon={<User className="h-4 w-4" aria-hidden="true" />}
                    onClick={() => {
                      onOpenChange(false);
                      onNavigate?.();
                      navigate("/settings");
                    }}
                  >
                    Profile &amp; Account
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    icon={<Settings className="h-4 w-4" aria-hidden="true" />}
                    onClick={() => {
                      onOpenChange(false);
                      onNavigate?.();
                      navigate("/settings");
                    }}
                  >
                    Preferences
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    variant="danger"
                    icon={<LogOut className="h-4 w-4" aria-hidden="true" />}
                    onClick={() => {
                      onOpenChange(false);
                      void handleSignOut();
                    }}
                  >
                    Sign out
                  </DropdownMenuItem>
                </div>
              )}
            </div>
          )}
        </DropdownMenuRoot>
      </div>
    </aside>
  );
}
