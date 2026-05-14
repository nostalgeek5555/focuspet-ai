"use client";
// components/layout/AppShell.tsx
// Client wrapper: hydrates Zustand stores from server data + renders app chrome

import { useEffect } from "react";
import type { Pet, Economy, DailyGoal } from "@prisma/client";
import type { AppUser } from "@/types";
import { usePetStore, useEconomyStore } from "@/store";
import BottomNav from "./BottomNav";
import ToastContainer from "./ToastContainer";

interface AppShellProps {
  user:       AppUser;
  pet:        Pet | null;
  economy:    Economy | null;
  dailyGoal:  DailyGoal | null;
  children:   React.ReactNode;
}

export default function AppShell({
  user,
  pet,
  economy,
  children,
}: AppShellProps) {
  const setPet     = usePetStore((s) => s.setPet);
  const setEconomy = useEconomyStore((s) => s.setEconomy);

  // Hydrate stores once on mount
  useEffect(() => {
    if (pet) {
      setPet({
        id:         pet.id,
        petId:      pet.petId,
        name:       pet.name,
        stage:      pet.stage,
        hunger:     pet.hunger,
        mood:       pet.mood,
        energy:     pet.energy,
        hygiene:    pet.hygiene,
        lastCaredAt: pet.lastCaredAt,
      });
    }

    if (economy) {
      setEconomy({
        id:            economy.id,
        coins:         economy.coins,
        xp:            economy.xp,
        level:         economy.level,
        xpToNext:      economy.xpToNext,
        streak:        economy.streak,
        longestStreak: economy.longestStreak,
        totalSessions: economy.totalSessions,
        totalFocusMin: economy.totalFocusMin,
        lastSessionAt: economy.lastSessionAt,
      });
    }
  }, [pet, economy, setPet, setEconomy]);

  return (
    // Phone frame wrapper — centers on desktop, full screen on mobile
    <div className="min-h-screen flex items-start justify-center bg-[#0a0c14] md:py-5 md:px-4">
      <div
        className="w-full md:w-[375px] md:h-[740px] md:rounded-[46px] md:overflow-hidden relative flex flex-col min-h-screen md:min-h-0"
        style={{
          background: "#F5F5F0",
          border: "2px solid #1e2133",
          boxShadow: "0 60px 120px rgba(0,0,0,.8)",
        }}
      >
        {/* Notch (desktop only) */}
        <div className="hidden md:block absolute top-0 left-1/2 -translate-x-1/2 w-[124px] h-7 bg-[#0a0c14] rounded-b-[20px] z-10" />

        {/* Main content area */}
        <main className="flex-1 overflow-hidden relative">
          {children}
        </main>

        {/* Bottom navigation */}
        <BottomNav userId={user.id} />

        {/* Global toasts */}
        <ToastContainer />
      </div>
    </div>
  );
}
