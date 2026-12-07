import type { HTMLAttributes } from "react";
import { forwardRef } from "react";
import { cn } from "../../lib/utils";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "success" | "warning" | "danger" | "info" | "lime";
}

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ className, variant = "default", children, ...props }, ref) => {
    const variants = {
      default: "bg-surface-subtle text-text-secondary",
      success: "bg-success-light text-[#073B32] dark:text-success",
      warning: "bg-warning-light text-[#6E4909] dark:text-warning",
      danger: "bg-danger-light text-[#9B2C2C] dark:text-danger",
      info: "bg-primary-light text-[#073B32] dark:text-[#F2F5F3]",
      lime: "bg-accent text-[#073B32]",
    };

    return (
      <span
        ref={ref}
        className={cn(
          "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold",
          variants[variant],
          className
        )}
        {...props}
      >
        {children}
      </span>
    );
  }
);

Badge.displayName = "Badge";
