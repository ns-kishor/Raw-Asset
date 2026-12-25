"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { CheckCircle2, AlertTriangle, Info, X } from "lucide-react";
import { cn } from "@/lib/cn";

type Toast = {
  id: number;
  title: string;
  description?: string;
  variant: "success" | "error" | "info";
};

type ToastContextValue = {
  push: (toast: Omit<Toast, "id" | "variant"> & { variant?: Toast["variant"] }) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast must be used inside <ToastProvider>");
  return context;
}

let counter = 0;

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const remove = useCallback((id: number) => {
    setToasts((items) => items.filter((item) => item.id !== id));
  }, []);

  const push = useCallback<ToastContextValue["push"]>(
    ({ title, description, variant = "success" }) => {
      const id = ++counter;
      setToasts((items) => [...items.slice(-3), { id, title, description, variant }]);
      window.setTimeout(() => remove(id), 4500);
    },
    [remove],
  );

  return (
    <ToastContext.Provider value={{ push }}>
      {children}
      <div
        aria-live="polite"
        aria-label="Notifications"
        className="pointer-events-none fixed bottom-5 right-4 z-[120] flex w-[min(92vw,380px)] flex-col gap-2 sm:right-6"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="status"
            className={cn(
              "pointer-events-auto flex animate-toast-in items-start gap-3 rounded-xl border border-ink/10 bg-white p-3.5 shadow-[0_18px_40px_-18px_rgba(10,10,10,0.35)]",
            )}
          >
            <span className="mt-0.5">
              {toast.variant === "success" ? (
                <CheckCircle2 className="h-4.5 w-4.5 text-[#1c6b3c]" />
              ) : toast.variant === "error" ? (
                <AlertTriangle className="h-4.5 w-4.5 text-[#b42318]" />
              ) : (
                <Info className="h-4.5 w-4.5 text-ink/60" />
              )}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[13px] font-medium text-ink">{toast.title}</p>
              {toast.description ? (
                <p className="mt-0.5 text-xs leading-relaxed text-ink/60">{toast.description}</p>
              ) : null}
            </div>
            <button
              onClick={() => remove(toast.id)}
              className="rounded-md p-0.5 text-ink/40 transition-colors hover:text-ink"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

/** Non-blocking, minimal feedback for pages without a form. */
export function InfoFlash({ message, tone = "success" }: { message: string; tone?: "success" | "error" }) {
  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(() => {}, 50);
    return () => window.clearTimeout(timer);
  }, [message]);
  if (!message) return null;
  return (
    <div
      className={cn(
        "mb-4 rounded-xl border px-4 py-3 text-sm",
        tone === "success"
          ? "border-[#cfe6d8] bg-[#f1f8f4] text-[#1c6b3c]"
          : "border-[#f0cdc9] bg-[#fdf4f3] text-[#b42318]",
      )}
    >
      {message}
    </div>
  );
}
