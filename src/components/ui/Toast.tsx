import { useState, useEffect, type ReactNode } from "react";
import { X, CheckCircle, AlertCircle, Info } from "lucide-react";
import { cn } from "../../lib/utils";
import {
  dismissToast,
  subscribeToasts,
  type ToastMessage,
  type ToastType,
} from "./toastStore";

const icons: Record<ToastType, ReactNode> = {
  success: <CheckCircle className="h-5 w-5 text-success" aria-hidden="true" />,
  error: <AlertCircle className="h-5 w-5 text-danger" aria-hidden="true" />,
  warning: <AlertCircle className="h-5 w-5 text-warning" aria-hidden="true" />,
  info: <Info className="h-5 w-5 text-[#073B32] dark:text-[#F2F5F3]" aria-hidden="true" />,
};

const borderColors: Record<ToastType, string> = {
  success: "border-l-success",
  error: "border-l-danger",
  warning: "border-l-warning",
  info: "border-l-primary dark:border-l-accent",
};

function ToastItem({ toastItem, onClose }: { toastItem: ToastMessage; onClose: (id: string) => void }) {
  return (
    <div
      className={cn(
        "pointer-events-auto flex items-start gap-3 p-4 rounded-[14px] border border-border bg-surface shadow-lg animate-slide-in border-l-4",
        borderColors[toastItem.type]
      )}
      role="alert"
    >
      <div className="flex-shrink-0 mt-0.5">{icons[toastItem.type]}</div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-text font-heading">{toastItem.title}</p>
        {toastItem.description && (
          <p className="mt-0.5 text-xs text-text-secondary">{toastItem.description}</p>
        )}
      </div>
      <button
        type="button"
        onClick={() => onClose(toastItem.id)}
        className="flex-shrink-0 p-1 rounded-lg text-text-tertiary hover:text-text hover:bg-surface-subtle transition-colors"
        aria-label="Dismiss"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    return subscribeToasts(setToasts);
  }, []);

  return (
    <>
      {children}
      {toasts.length > 0 && (
        <div
          className="pointer-events-none fixed top-20 right-4 z-50 flex flex-col gap-2 w-full max-w-sm px-4 sm:px-0"
          aria-live="polite"
          aria-label="Notifications"
        >
          {toasts.map((item) => (
            <ToastItem key={item.id} toastItem={item} onClose={dismissToast} />
          ))}
        </div>
      )}
    </>
  );
}
