import { useState, useEffect } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { ThemeBackdrop } from "../theme/ThemeScenery";
import { cn } from "../../lib/utils";
import { LayoutDashboard, Receipt, Wallet, Target, Menu } from "lucide-react";

const mobileNavItems = [
  { name: "Home", href: "/", icon: LayoutDashboard },
  { name: "Expenses", href: "/expenses", icon: Receipt },
  { name: "Income", href: "/income", icon: Wallet },
  { name: "Budgets", href: "/budgets", icon: Target },
];

export function MainLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [location.pathname]);

  useEffect(() => {
    const closeOnHistory = () => setSidebarOpen(false);
    window.addEventListener("popstate", closeOnHistory);
    return () => window.removeEventListener("popstate", closeOnHistory);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && !e.ctrlKey && !e.shiftKey && !e.metaKey) {
        switch (e.key.toLowerCase()) {
          case "d":
            e.preventDefault();
            setSidebarOpen(false);
            navigate("/");
            break;
          case "e":
            e.preventDefault();
            setSidebarOpen(false);
            navigate("/expenses");
            break;
          case "i":
            e.preventDefault();
            setSidebarOpen(false);
            navigate("/income");
            break;
          case "b":
            e.preventDefault();
            setSidebarOpen(false);
            navigate("/budgets");
            break;
          case "s":
            e.preventDefault();
            setSidebarOpen(false);
            navigate("/savings");
            break;
          case "a":
            e.preventDefault();
            setSidebarOpen(false);
            navigate("/analytics");
            break;
          case "t":
            e.preventDefault();
            setSidebarOpen(false);
            navigate("/settings");
            break;
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [navigate]);

  return (
    <div className="min-h-screen bg-bg text-text relative">
      <ThemeBackdrop variant="app" />

      {/* Desktop Fixed Sidebar + Mobile Slide Drawer */}
      <div
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 transform transition-transform duration-200 ease-out lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <Sidebar onNavigate={() => setSidebarOpen(false)} />
      </div>

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-backdrop backdrop-blur-[1px] lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Main Content Area */}
      <div className="lg:pl-64 min-h-screen flex flex-col relative z-10">
        <Header onMenuClick={() => setSidebarOpen(true)} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 pb-24 md:pb-8 max-w-7xl w-full mx-auto" role="main">
          <Outlet />
        </main>
      </div>

      {/* Compact Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile quick navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-surface/95 backdrop-blur-md border-t border-border px-2 py-1.5 flex items-center justify-around"
      >
        {mobileNavItems.map((item) => {
          const isActive =
            location.pathname === item.href ||
            (item.href !== "/" && location.pathname.startsWith(item.href));
          return (
            <NavLink
              key={item.name}
              to={item.href}
              className={() =>
                cn(
                  "flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl text-[11px] font-medium transition-colors",
                  isActive
                    ? "text-primary-ink bg-primary-light font-semibold"
                    : "text-text-secondary"
                )
              }
            >
              <item.icon className="h-4 w-4" aria-hidden="true" />
              <span>{item.name}</span>
            </NavLink>
          );
        })}
        <button
          type="button"
          onClick={() => setSidebarOpen(true)}
          className="flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl text-[11px] font-medium text-muted hover:text-text"
          aria-label="More navigation options"
        >
          <Menu className="h-4 w-4" aria-hidden="true" />
          <span>More</span>
        </button>
      </nav>
    </div>
  );
}
