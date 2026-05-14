// store/useEconomyStore.ts
// Zustand store for economy — coins, XP, level, streak

import { create } from "zustand";
import { devtools } from "zustand/middleware";
import type { EconomyData } from "@/types";
import { xpToNextLevel } from "@/lib/utils";

interface EconomyState {
  economy:    EconomyData | null;
  xpProgress: number; // 0-100 percentage

  // Actions
  setEconomy: (economy: EconomyData) => void;
  addCoins:   (amount: number) => void;
  addXP:      (amount: number) => void;
  spendCoins: (amount: number) => boolean; // returns false if insufficient
}

export const useEconomyStore = create<EconomyState>()(
  devtools(
    (set, get) => ({
      economy:    null,
      xpProgress: 0,

      setEconomy: (economy) =>
        set({
          economy,
          xpProgress: Math.round((economy.xp / economy.xpToNext) * 100),
        }),

      addCoins: (amount) => {
        const { economy } = get();
        if (!economy) return;
        set({
          economy: { ...economy, coins: economy.coins + amount },
        });
      },

      addXP: (amount) => {
        const { economy } = get();
        if (!economy) return;
        let xp    = economy.xp + amount;
        let level = economy.level;
        let xpToNext = economy.xpToNext;

        // Handle level-up
        while (xp >= xpToNext) {
          xp -= xpToNext;
          level++;
          xpToNext = xpToNextLevel(level);
        }

        set({
          economy:    { ...economy, xp, level, xpToNext },
          xpProgress: Math.round((xp / xpToNext) * 100),
        });
      },

      spendCoins: (amount) => {
        const { economy } = get();
        if (!economy || economy.coins < amount) return false;
        set({
          economy: { ...economy, coins: economy.coins - amount },
        });
        return true;
      },
    }),
    { name: "economy-store" }
  )
);
