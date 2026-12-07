import { cn } from "../../lib/utils";

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-[18px] bg-surface-subtle border border-border/60",
        className
      )}
      aria-hidden="true"
    />
  );
}
