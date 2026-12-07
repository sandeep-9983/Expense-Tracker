import type { ButtonHTMLAttributes } from "react";
import { forwardRef } from "react";
import { cn } from "../../lib/utils";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "danger" | "ghost" | "outline";
  size?: "sm" | "md" | "lg";
  isLoading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", isLoading, children, disabled, ...props }, ref) => {
    const baseStyles =
      "inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all duration-150 cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary/30 focus:ring-offset-2 focus:ring-offset-bg active:scale-[0.985] disabled:opacity-50 disabled:pointer-events-none";

    const variants = {
      primary:
        "bg-primary text-white hover:bg-primary-hover shadow-sm",
      secondary:
        "bg-accent text-[#073B32] hover:bg-accent-hover shadow-sm",
      danger:
        "bg-danger-light text-[#9B2C2C] dark:text-danger hover:bg-danger/20 border border-danger/20",
      ghost:
        "bg-transparent text-text-secondary hover:bg-surface-subtle hover:text-text",
      outline:
        "border border-border bg-surface text-[#073B32] dark:text-[#F2F5F3] hover:bg-primary-light/70 hover:border-primary/25",
    };

    const sizes = {
      sm: "px-3.5 py-1.5 text-xs rounded-[12px]",
      md: "px-4 py-2.5 text-sm rounded-[13px]",
      lg: "px-6 py-3 text-base rounded-[14px]",
    };

    return (
      <button
        ref={ref}
        className={cn(baseStyles, variants[variant], sizes[size], className)}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading && (
          <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
        )}
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";
