// store/useUIStore.ts
// Zustand store for global UI state — toasts, overlays, loading

import { create } from "zustand";
import { devtools } from "zustand/middleware";

export interface Toast {
  id:      string;
  message: string;
  type:    "success" | "error" | "info";
  color?:  string;
}

interface UIState {
  toasts:       Toast[];
  activeOverlay: string | null;  // e.g. "care-modal", "evo-ceremony"

  // Toast actions
  showToast:    (message: string, type?: Toast["type"], color?: string) => void;
  dismissToast: (id: string) => void;

  // Overlay actions
  openOverlay:  (name: string) => void;
  closeOverlay: () => void;
}

let toastIdCounter = 0;

export const useUIStore = create<UIState>()(
  devtools(
    (set, get) => ({
      toasts:        [],
      activeOverlay: null,

      showToast: (message, type = "success", color) => {
        const id = String(++toastIdCounter);
        set({ toasts: [...get().toasts, { id, message, type, color }] });

        // Auto-dismiss after 2.8s
        setTimeout(() => get().dismissToast(id), 2800);
      },

      dismissToast: (id) =>
        set({ toasts: get().toasts.filter((t) => t.id !== id) }),

      openOverlay:  (name)  => set({ activeOverlay: name }),
      closeOverlay: ()       => set({ activeOverlay: null }),
    }),
    { name: "ui-store" }
  )
);
