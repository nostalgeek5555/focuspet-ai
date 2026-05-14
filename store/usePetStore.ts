// store/usePetStore.ts
// Zustand store for pet state — synced with DB via server actions

import { create } from "zustand";
import { devtools } from "zustand/middleware";
import type { PetData, CareAction } from "@/types";
import { getWellnessState } from "@/lib/utils";
import { petCareAction } from "@/actions/pet";

interface PetState {
  pet:            PetData | null;
  isLoading:      boolean;
  lastCareToast:  string | null;

  // Actions
  setPet:         (pet: PetData) => void;
  care:           (action: CareAction) => Promise<void>;
  setLastCareToast: (msg: string | null) => void;

  // Computed
  wellnessState: () => "happy" | "neutral" | "sad" | "critical";
}

const CARE_CONFIG: Record<CareAction, { delta: Record<string, number>; toast: string }> = {
  feed:  { delta: { hunger:  15 }, toast: "🍎 Minty loved the apple! +15 Hunger"  },
  play:  { delta: { mood:    20 }, toast: "🎾 Minty is happy! +20 Mood"           },
  sleep: { delta: { energy:  25 }, toast: "😴 Minty rested! +25 Energy"           },
  bath:  { delta: { hygiene: 20 }, toast: "🛁 Minty is sparkling! +20 Hygiene"    },
};

export const usePetStore = create<PetState>()(
  devtools(
    (set, get) => ({
      pet:           null,
      isLoading:     false,
      lastCareToast: null,

      setPet: (pet) => set({ pet }),

      care: async (action) => {
        const pet = get().pet;
        if (!pet) return;

        const config = CARE_CONFIG[action];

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
          lastCareToast: config.toast,
        });

        // Persist to DB
        const result = await petCareAction({ action });
        if (!result.success) {
          // Revert on failure
          set({ pet });
        }

        // Clear toast after 2.5s
        setTimeout(() => set({ lastCareToast: null }), 2500);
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
