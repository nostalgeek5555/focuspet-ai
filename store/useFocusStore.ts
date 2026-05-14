// store/useFocusStore.ts
// Zustand store for focus session timer state (client-only)

import { create } from "zustand";
import { devtools } from "zustand/middleware";
import type { SessionMode, FocusCategory, SessionReward } from "@/types";

export type SessionPhase = "setup" | "active" | "paused" | "done";

interface FocusState {
  phase:       SessionPhase;
  durationMin: number;
  mode:        SessionMode;
  category:    FocusCategory;
  task:        string;

  // Timer
  totalSeconds:     number;
  remainingSeconds: number;

  // Rewards (populated when done)
  reward: SessionReward | null;

  // Actions
  configure: (config: {
    durationMin: number;
    mode:        SessionMode;
    category:    FocusCategory;
    task:        string;
  }) => void;
  start:    () => void;
  pause:    () => void;
  resume:   () => void;
  tick:     () => void;      // called every second by timer
  finish:   () => void;
  setReward: (reward: SessionReward) => void;
  reset:    () => void;
}

const DEFAULT: Pick<FocusState, "phase" | "durationMin" | "mode" | "category" | "task" | "totalSeconds" | "remainingSeconds" | "reward"> = {
  phase:            "setup",
  durationMin:      25,
  mode:             "POMODORO",
  category:         "study",
  task:             "",
  totalSeconds:     25 * 60,
  remainingSeconds: 25 * 60,
  reward:           null,
};

export const useFocusStore = create<FocusState>()(
  devtools(
    (set, get) => ({
      ...DEFAULT,

      configure: (config) =>
        set({
          ...config,
          totalSeconds:     config.durationMin * 60,
          remainingSeconds: config.durationMin * 60,
          phase:            "setup",
          reward:           null,
        }),

      start: () =>
        set({
          phase:            "active",
          totalSeconds:     get().durationMin * 60,
          remainingSeconds: get().durationMin * 60,
        }),

      pause: () => set({ phase: "paused" }),

      resume: () => set({ phase: "active" }),

      tick: () => {
        const { remainingSeconds } = get();
        if (remainingSeconds <= 1) {
          set({ remainingSeconds: 0, phase: "done" });
        } else {
          set({ remainingSeconds: remainingSeconds - 1 });
        }
      },

      finish: () => set({ phase: "done" }),

      setReward: (reward) => set({ reward }),

      reset: () => set({ ...DEFAULT }),
    }),
    { name: "focus-store" }
  )
);
