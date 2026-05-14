// types/index.ts
// Shared TypeScript types for the entire app

import type { Stage, SubscriptionPlan, SubscriptionStatus, SessionMode } from "@prisma/client";
import type { WellnessState } from "@/lib/utils";

// ─── Re-exports from Prisma ────────────────────────────────────────────────────
export type { Stage, SubscriptionPlan, SubscriptionStatus, SessionMode };
export type { WellnessState };

// ─── Pet ──────────────────────────────────────────────────────────────────────
export interface PetData {
  id:     string;
  petId:  number;
  name:   string;
  stage:  Stage;
  hunger: number;
  mood:   number;
  energy: number;
  hygiene: number;
  lastCaredAt: Date;
}

export type CareAction = "feed" | "play" | "sleep" | "bath";

export interface CareActionConfig {
  action:    CareAction;
  emoji:     string;
  label:     string;
  statKey:   keyof Pick<PetData, "hunger" | "mood" | "energy" | "hygiene">;
  delta:     number;
  cost:      number; // coins cost (0 = free)
}

// ─── Pet profiles ─────────────────────────────────────────────────────────────
export interface PetProfile {
  id:          number;
  name:        string;
  type:        string;
  emoji:       string;
  locked:      boolean;  // free pet or premium
  personality: string;   // "Balanced" | "Streak Keeper" | "Deep Focus" | "Coin Finder"
  tip:         string;
  xpMult:      number;
  coinMult:    number;
  moodBoost:   number;
}

export const PET_PROFILES: PetProfile[] = [
  {
    id: 1, name: "Minty", type: "Teal Bear",  emoji: "🐻", locked: false,
    personality: "Balanced",     xpMult: 1.0, coinMult: 1.0, moodBoost: 1.0,
    tip: "Minty excels at every focus style equally.",
  },
  {
    id: 2, name: "Sakura", type: "Pink Bunny", emoji: "🐰", locked: true,
    personality: "Streak Keeper", xpMult: 1.0, coinMult: 1.0, moodBoost: 1.3,
    tip: "Sakura gives +50% XP on streak days!",
  },
  {
    id: 3, name: "Ember",  type: "Amber Fox",  emoji: "🦊", locked: true,
    personality: "Deep Focus",   xpMult: 1.25, coinMult: 1.0, moodBoost: 1.0,
    tip: "Ember gives +25% XP on sessions ≥ 50 min.",
  },
  {
    id: 4, name: "Bamboo", type: "Panda",       emoji: "🐼", locked: true,
    personality: "Coin Finder",  xpMult: 1.0, coinMult: 1.5, moodBoost: 1.0,
    tip: "Bamboo earns 50% more coins on every session.",
  },
];

// ─── Economy ──────────────────────────────────────────────────────────────────
export interface EconomyData {
  id:            string;
  coins:         number;
  xp:            number;
  level:         number;
  xpToNext:      number;
  streak:        number;
  longestStreak: number;
  totalSessions: number;
  totalFocusMin: number;
  lastSessionAt: Date | null;
}

// ─── Focus session ────────────────────────────────────────────────────────────
export type FocusCategory = "study" | "work" | "creative" | "reading";

export interface SessionConfig {
  durationMin: number;
  mode:        SessionMode;
  category:    FocusCategory;
  task:        string;
}

export interface SessionReward {
  xp:        number;
  coins:     number;
  moodBoost: number;
}

// ─── User (augmented session user) ────────────────────────────────────────────
export interface AppUser {
  id:        string;
  name:      string | null;
  email:     string | null;
  image:     string | null;
  isPremium: boolean;
}

// ─── Full dashboard data (loaded server-side) ─────────────────────────────────
export interface DashboardData {
  user:          AppUser;
  pet:           PetData;
  economy:       EconomyData;
  dailyGoal:     { target: number; completed: number };
  recentSessions: RecentSession[];
}

export interface RecentSession {
  id:          string;
  durationMin: number;
  category:    string;
  task:        string | null;
  xpEarned:    number;
  coinsEarned: number;
  completedAt: Date;
}

// ─── Shop item ────────────────────────────────────────────────────────────────
export interface ShopItem {
  id:       string;
  name:     string;
  emoji:    string;
  price:    number;
  category: "food" | "accessory" | "background" | "special";
  effect?:  {
    stat:  keyof Pick<PetData, "hunger" | "mood" | "energy" | "hygiene"> | "all" | "xp";
    delta: number;
  };
  isPremium?: boolean;
  isFree?:    boolean;
}

// ─── API response shape ───────────────────────────────────────────────────────
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?:   T;
  error?:  string;
}

// ─── Weekly plan (AI-generated) ───────────────────────────────────────────────
export interface WeekPlanDay {
  day:      string;
  sessions: number;
  duration: number;
  task:     string;
}

// ─── Auth.js session extension ────────────────────────────────────────────────
declare module "next-auth" {
  interface Session {
    user: {
      id:    string;
      name:  string | null;
      email: string | null;
      image: string | null;
    };
  }
}
