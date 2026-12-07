import type { ReactNode } from "react";
import { Card, CardContent } from "./Card";
import { cn } from "../../lib/utils";

interface StatCardProps {
  label: string;
  value: string;
  sublabel?: string;
  trend?: number | null;
  trendPositiveIsGood?: boolean;
  icon: ReactNode;
  iconContainerClassName?: string;
  variant?: "default" | "featured";
}

export function StatCard({
  label,
  value,
  sublabel,
  trend,
  trendPositiveIsGood = true,
  icon,
  iconContainerClassName,
  variant = "default",
}: StatCardProps) {
  const hasTrend = trend !== null && trend !== undefined;
  const isGood = hasTrend ? (trendPositiveIsGood ? trend >= 0 : trend <= 0) : true;
  const isFeatured = variant === "featured";

  return (
    <Card
      hoverable
      className={cn(
        isFeatured &&
          "bg-[#073B32] dark:bg-[#0F483B] border-[#073B32] dark:border-[#1B6857] text-white"
      )}
    >
      <CardContent className="p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p
              className={cn(
                "text-xs font-medium tracking-wide",
                isFeatured ? "text-[#F2F5F3]" : "text-muted"
              )}
            >
              {label}
            </p>
            <p
              className={cn(
                "mt-2 text-2xl sm:text-[1.6rem] font-financial leading-tight break-words",
                isFeatured ? "text-white" : "text-text"
              )}
            >
              {value}
            </p>
          </div>
          <div
            className={cn(
              "h-10 w-10 rounded-xl flex items-center justify-center flex-shrink-0",
              isFeatured
                ? "bg-[#A7E86D] text-[#073B32]"
                : iconContainerClassName ?? "bg-primary-light text-[#073B32] dark:text-[#F2F5F3]"
            )}
          >
            {icon}
          </div>
        </div>
        {(hasTrend || sublabel) && (
          <div className="mt-3.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
            {hasTrend && (
              <span
                className={cn(
                  "inline-flex items-center rounded-full px-2 py-0.5 font-semibold tabular-nums",
                  isFeatured
                    ? "bg-[#A7E86D] text-[#073B32]"
                    : isGood
                    ? "bg-success-light text-[#073B32] dark:text-success"
                    : "bg-danger-light text-[#9B2C2C] dark:text-danger"
                )}
              >
                {trend > 0 ? `+${trend}%` : `${trend}%`}
              </span>
            )}
            {sublabel && (
              <span className={cn("leading-snug", isFeatured ? "text-[#E2EBE6]" : "text-muted")}>
                {sublabel}
              </span>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
