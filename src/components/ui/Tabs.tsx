import { cn } from "../../lib/utils";

export interface TabOption<T extends string = string> {
  value: T;
  label: string;
}

interface TabsProps<T extends string = string> {
  options: TabOption<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}

export function Tabs<T extends string = string>({
  options,
  value,
  onChange,
  className,
}: TabsProps<T>) {
  return (
    <div
      role="tablist"
      className={cn(
        "inline-flex items-center gap-1 rounded-[13px] border border-border bg-surface-subtle p-1",
        className
      )}
    >
      {options.map((tab) => {
        const isActive = tab.value === value;
        return (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.value)}
            className={cn(
              "px-3.5 py-1.5 rounded-[10px] text-xs sm:text-sm font-semibold transition-all duration-150 cursor-pointer",
              isActive
                ? "bg-primary text-on-primary shadow-sm"
                : "text-text-secondary hover:text-text hover:bg-surface/60"
            )}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
