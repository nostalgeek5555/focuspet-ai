import { create } from "zustand";
import { devtools } from "zustand/middleware";
import type { PetData, CareAction } from "@/types";
import { getWellnessState } from "@/lib/utils";
import { petCareAction } from "@/actions/pet";

interface PetState {
  pet:           PetData | null;
  isLoading:     boolean;
  lastCareToast: string | null;
  _toastTimer:   ReturnType<typeof setTimeout> | null;

  setPet:           (pet: PetData) => void;
  care:             (action: CareAction) => Promise<void>;
  setLastCareToast: (msg: string | null) => void;
  wellnessState:    () => "happy" | "neutral" | "sad" | "critical";
}

const CARE_CONFIG: Record<CareAction, {
  delta:   Record<string, number>;
  toastFn: (name: string) => string;
}> = {
  feed:  { delta: { hunger:  15 }, toastFn: (n) => `🍎 ${n} loved the apple! +15 Hunger`  },
  play:  { delta: { mood:    20 }, toastFn: (n) => `🎾 ${n} is happy! +20 Mood`           },
  sleep: { delta: { energy:  25 }, toastFn: (n) => `😴 ${n} rested! +25 Energy`           },
  bath:  { delta: { hygiene: 20 }, toastFn: (n) => `🛁 ${n} is sparkling! +20 Hygiene`    },
};

export const usePetStore = create<PetState>()(
  devtools(
    (set, get) => ({
      pet:           null,
      isLoading:     false,
      lastCareToast: null,
      _toastTimer:   null,

      setPet: (pet) => set({ pet }),

      care: async (action) => {
        const snapshot = get();
        const pet      = snapshot.pet;
        if (!pet) return;

        const config = CARE_CONFIG[action];
        const toast  = config.toastFn(pet.name);

        // Cancel any pending toast clear
        if (snapshot._toastTimer) clearTimeout(snapshot._toastTimer);

        // Optimistic update
        set({
          pet: {
            ...pet,
            ...(Object.fromEntries(
              Object.entries(config.delta).map(([key, delta]) => [
                key,
                Math.min(100, (pet[key as keyof PetData] as number) + delta),
              ])
            ) as Partial<PetData>),
          },
          lastCareToast: toast,
        });

        // Persist to DB; revert on failure
        const result = await petCareAction({ action });
        if (!result.success) {
          set({ pet });
        }

        // Schedule toast clear; store ref so rapid re-care cancels previous
        const timer = setTimeout(
          () => set({ lastCareToast: null, _toastTimer: null }),
          2500
        );
        set({ _toastTimer: timer });
      },

      setLastCareToast: (msg) => set({ lastCareToast: msg }),

      wellnessState: () => {
        const pet = get().pet;
        if (!pet) return "happy";
        return getWellnessState(pet);
      },
    }),
    { name: "pet-store" }
  )
);
