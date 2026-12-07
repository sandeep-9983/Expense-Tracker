import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "../../lib/utils";
import { Button } from "./Button";
import { ChevronDown } from "lucide-react";

interface DropdownMenuTriggerProps {
  children: ReactNode;
  className?: string;
  "aria-label"?: string;
}

interface DropdownMenuContentProps {
  children: ReactNode;
  className?: string;
  align?: "start" | "end";
}

interface DropdownMenuItemProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "danger";
  icon?: ReactNode;
}

interface DropdownMenuRootProps {
  children: (props: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    triggerRef: React.RefObject<HTMLButtonElement | null>;
    contentRef: React.RefObject<HTMLDivElement | null>;
  }) => ReactNode;
}

export function DropdownMenuRoot({ children }: DropdownMenuRootProps) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (triggerRef.current?.contains(e.target as Node)) return;
      if (contentRef.current?.contains(e.target as Node)) return;
      setOpen(false);
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleEscape);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  return (
    <Fragment>
      {children({
        open,
        onOpenChange: setOpen,
        triggerRef,
        contentRef,
      })}
    </Fragment>
  );
}

export function DropdownMenuTrigger({ children, className, "aria-label": ariaLabel }: DropdownMenuTriggerProps) {
  return (
    <Button
      variant="ghost"
      size="sm"
      className={cn("gap-1", className)}
      aria-label={ariaLabel}
      aria-haspopup="true"
      aria-expanded={false}
    >
      {children}
      <ChevronDown className="h-4 w-4 text-muted" aria-hidden="true" />
    </Button>
  );
}

export function DropdownMenuContent({ children, align = "end" }: DropdownMenuContentProps) {
  return (
    <div
      ref={(el) => {
        if (el) {
          (el as HTMLDivElement).style.position = "fixed";
        }
      }}
      className={cn(
        "z-50 min-w-[180px] rounded-[14px] border border-border bg-surface py-1.5 shadow-lg animate-in",
        align === "end" ? "right-0" : "left-0"
      )}
      role="menu"
    >
      {children}
    </div>
  );
}

export function DropdownMenuItem({
  children,
  variant = "default",
  icon,
  className,
  onClick,
  ...props
}: DropdownMenuItemProps) {
  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    onClick?.(e);
  };

  return (
    <button
      className={cn(
        "flex w-full items-center gap-2 px-3 py-2 text-sm text-text-secondary outline-none transition-colors hover:bg-surface-subtle hover:text-text rounded-lg mx-1 w-[calc(100%-0.5rem)] cursor-pointer",
        variant === "danger" && "text-danger hover:bg-danger-light",
        className
      )}
      role="menuitem"
      onClick={handleClick}
      {...props}
    >
      {icon && <span className="h-4 w-4 flex-shrink-0" aria-hidden="true">{icon}</span>}
      {children}
    </button>
  );
}

export function DropdownMenuSeparator() {
  return <hr className="my-1 border-border" role="separator" />;
}

export function DropdownMenuLabel({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("px-3 py-1.5 text-xs font-medium text-text-tertiary", className)}>{children}</p>;
}