import React, { createContext, useCallback, useContext, useState } from "react";
import { X, CheckCircle2, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ToastPayload {
  title: string;
  description?: string;
  variant?: "default" | "destructive";
}

interface ToastItem extends ToastPayload {
  id: number;
}

const ToastCtx = createContext<{ notify: (t: ToastPayload) => void }>({
  notify: () => {},
});

export function useNotify() {
  return useContext(ToastCtx);
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: number) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const notify = useCallback(
    (payload: ToastPayload) => {
      const id = Date.now() + Math.floor(Math.random() * 1000);
      setItems((prev) => [...prev, { ...payload, id }]);
      window.setTimeout(() => dismiss(id), 5500);
    },
    [dismiss]
  );

  return (
    <ToastCtx.Provider value={{ notify }}>
      {children}
      <div
        aria-live="polite"
        className="fixed bottom-4 right-4 z-[60] flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0"
      >
        {items.map((item) => {
          const isError = item.variant === "destructive";
          return (
            <div
              key={item.id}
              className={cn(
                "relative flex items-start gap-3 rounded-xl border p-4 shadow-large transition-all",
                isError
                  ? "border-destructive bg-destructive text-destructive-foreground"
                  : "border-border bg-card text-foreground"
              )}
            >
              {isError ? (
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
              ) : (
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-brand-bright" />
              )}
              <div className="min-w-0 flex-1 pr-5">
                <p className="text-sm font-bold">{item.title}</p>
                {item.description && (
                  <p
                    className={cn(
                      "mt-1 text-xs leading-relaxed",
                      isError ? "opacity-90" : "text-muted-foreground"
                    )}
                  >
                    {item.description}
                  </p>
                )}
              </div>
              <button
                type="button"
                aria-label="Fermer la notification"
                onClick={() => dismiss(item.id)}
                className="absolute right-2.5 top-2.5 cursor-pointer rounded-md p-1 opacity-60 hover:opacity-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastCtx.Provider>
  );
}
