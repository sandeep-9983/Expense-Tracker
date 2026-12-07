export type ToastType = "success" | "error" | "info" | "warning";

export interface ToastMessage {
  id: string;
  type: ToastType;
  title: string;
  description?: string;
  duration?: number;
}

type ToastInput = Omit<ToastMessage, "id">;

let toastId = 0;
const listeners: Array<(toasts: ToastMessage[]) => void> = [];
let activeToasts: ToastMessage[] = [];

function notify() {
  const snapshot = [...activeToasts];
  listeners.forEach((listener) => listener(snapshot));
}

export function subscribeToasts(listener: (toasts: ToastMessage[]) => void): () => void {
  listeners.push(listener);
  listener([...activeToasts]);
  return () => {
    const idx = listeners.indexOf(listener);
    if (idx > -1) listeners.splice(idx, 1);
  };
}

export function dismissToast(id: string): void {
  activeToasts = activeToasts.filter((t) => t.id !== id);
  notify();
}

export function toast(props: ToastInput): string {
  const id = `${++toastId}-${Date.now()}`;
  const newToast: ToastMessage = { id, ...props };
  activeToasts = [...activeToasts, newToast];
  notify();

  setTimeout(() => {
    dismissToast(id);
  }, props.duration ?? 4500);

  return id;
}

toast.success = (title: string, description?: string) => toast({ type: "success", title, description });
toast.error = (title: string, description?: string) => toast({ type: "error", title, description });
toast.warning = (title: string, description?: string) => toast({ type: "warning", title, description });
toast.info = (title: string, description?: string) => toast({ type: "info", title, description });
