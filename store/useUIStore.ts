import { create } from "zustand";
import { devtools } from "zustand/middleware";

export interface Toast {
  id:      string;
  message: string;
  type:    "success" | "error" | "info";
  color?:  string;
}

interface UIState {
  toasts:        Toast[];
  activeOverlay: string | null;
  _timers:       Map<string, ReturnType<typeof setTimeout>>;

  showToast:    (message: string, type?: Toast["type"], color?: string) => void;
  dismissToast: (id: string) => void;
  openOverlay:  (name: string) => void;
  closeOverlay: () => void;
}

let toastIdCounter = 0;

export const useUIStore = create<UIState>()(
  devtools(
    (set, get) => ({
      toasts:        [],
      activeOverlay: null,
      _timers:       new Map(),

      showToast: (message, type = "success", color) => {
        const id     = String(++toastIdCounter);
        const timers = new Map(get()._timers);
        timers.set(id, setTimeout(() => get().dismissToast(id), 2800));
        set({
          toasts:  [...get().toasts, { id, message, type, color }],
          _timers: timers,
        });
      },

      dismissToast: (id) => {
        const timers = new Map(get()._timers);
        const t      = timers.get(id);
        if (t) { clearTimeout(t); timers.delete(id); }
        set({
          toasts:  get().toasts.filter((toast) => toast.id !== id),
          _timers: timers,
        });
      },

      openOverlay:  (name) => set({ activeOverlay: name }),
      closeOverlay: ()     => set({ activeOverlay: null }),
    }),
    { name: "ui-store" }
  )
);
