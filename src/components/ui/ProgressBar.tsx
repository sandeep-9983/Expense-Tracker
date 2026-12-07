import { cn } from "../../lib/utils";

interface ProgressBarProps {
  value: number; // 0-100+
  tone?: "lime" | "forest" | "warning" | "danger" | "custom";
  customColor?: string;
  heightClass?: string;
  className?: string;
}

export function ProgressBar({
  value,
  tone = "lime",
  customColor,
  heightClass = "h-2.5",
  className,
}: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(value, 100));

  const toneClasses = {
    lime: "bg-accent dark:bg-accent",
    forest: "bg-primary",
    warning: "bg-warning",
    danger: "bg-danger",
    custom: "",
  };

  return (
    <div
      className={cn("w-full rounded-full bg-surface-subtle overflow-hidden", heightClass, className)}
      role="progressbar"
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={cn("h-full rounded-full transition-all duration-500 ease-out", toneClasses[tone])}
        style={{
          width: `${clamped}%`,
          ...(tone === "custom" && customColor ? { backgroundColor: customColor } : {}),
        }}
      />
    </div>
  );
}
