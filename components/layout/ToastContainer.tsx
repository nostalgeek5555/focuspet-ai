"use client";
// components/layout/ToastContainer.tsx

import { useUIStore } from "@/store";
import { cn } from "@/lib/utils";

export default function ToastContainer() {
  const { toasts, dismissToast } = useUIStore();

  if (toasts.length === 0) return null;

  return (
    <div className="absolute top-12 left-1/2 -translate-x-1/2 z-50 flex flex-col gap-2 pointer-events-none w-full px-4">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          onClick={() => dismissToast(toast.id)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === "Escape") dismissToast(toast.id);
          }}
          role="alert"
          aria-live="polite"
          tabIndex={0}
          className={cn(
            "pointer-events-auto mx-auto px-4 py-[10px] rounded-[20px] text-[12px] font-extrabold text-white whitespace-nowrap shadow-lg animate-fade-in cursor-pointer focus:outline-none focus:ring-2 focus:ring-white/50",
            toast.color
              ? ""
              : toast.type === "error"
              ? "bg-red-500"
              : toast.type === "info"
              ? "bg-blue-500"
              : "bg-teal-400"
          )}
          style={toast.color ? { background: toast.color } : undefined}
        >
          {toast.message}
        </div>
      ))}
    </div>
  );
}
