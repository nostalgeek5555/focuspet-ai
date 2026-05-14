// lib/utils.ts
// Shared utility functions used across the app

import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { Stage } from "@prisma/client";

// ─── Tailwind class merger ─────────────────────────────────────────────────────
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ─── XP & Levelling ───────────────────────────────────────────────────────────
export function xpToNextLevel(level: number): number {
  if (level < 10)  return 500;
  if (level < 25)  return 750;
  if (level < 50)  return 1000;
  return 1500;
}

export function levelFromXP(totalXP: number): { level: number; xp: number; xpToNext: number } {
  let level = 1;
  let remaining = totalXP;
  while (true) {
    const needed = xpToNextLevel(level);
    if (remaining < needed) break;
    remaining -= needed;
    level++;
  }
  return { level, xp: remaining, xpToNext: xpToNextLevel(level) };
}

// ─── Session rewards ───────────────────────────────────────────────────────────
export function calculateRewards(
  durationMin: number,
  petCoinMult: number = 1.0,
  petXPMult: number   = 1.0
): { xp: number; coins: number; moodBoost: number } {
  const base = durationMin >= 50 ? "long" : durationMin >= 25 ? "medium" : "short";

  const rewards = {
    short:  { xp: 40,  coins: 20,  mood: 10 },
    medium: { xp: 80,  coins: 40,  mood: 20 },
    long:   { xp: 160, coins: 80,  mood: 30 },
  } as const;

  const r = rewards[base];
  return {
    xp:        Math.round(r.xp    * petXPMult),
    coins:     Math.round(r.coins * petCoinMult),
    moodBoost: r.mood,
  };
}

// ─── Wellness / Pet state ──────────────────────────────────────────────────────
export type WellnessState = "happy" | "neutral" | "sad" | "critical";

export function getWellnessState(wellness: {
  hunger: number;
  mood: number;
  energy: number;
  hygiene: number;
}): WellnessState {
  const avg = (wellness.hunger + wellness.mood + wellness.energy + wellness.hygiene) / 4;
  if (avg > 80) return "happy";
  if (avg > 60) return "neutral";
  if (avg > 35) return "sad";
  return "critical";
}

// ─── Pet evolution stages ─────────────────────────────────────────────────────
export function getStageFromLevel(level: number): Stage {
  if (level >= 50) return "LUMINARY";
  if (level >= 25) return "RADIANT";
  if (level >= 10) return "BLOOM";
  return "SPROUT";
}

export const STAGE_LABELS: Record<Stage, string> = {
  SPROUT:   "🌱 Sprout",
  BLOOM:    "🌸 Bloom",
  RADIANT:  "✨ Radiant",
  LUMINARY: "👑 Luminary",
};

// ─── Time formatting ───────────────────────────────────────────────────────────
export function formatTimer(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function formatMinutes(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

// ─── Date utilities ────────────────────────────────────────────────────────────
export function isToday(date: Date): boolean {
  const today = new Date();
  return (
    date.getDate()     === today.getDate()    &&
    date.getMonth()    === today.getMonth()   &&
    date.getFullYear() === today.getFullYear()
  );
}

export function isYesterday(date: Date): boolean {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return (
    date.getDate()     === yesterday.getDate()    &&
    date.getMonth()    === yesterday.getMonth()   &&
    date.getFullYear() === yesterday.getFullYear()
  );
}

export function getWeekStart(date: Date = new Date()): Date {
  const d    = new Date(date);
  const day  = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Mon = start
  d.setDate(diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

// ─── Number formatting ─────────────────────────────────────────────────────────
export function formatCoins(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000)     return n.toLocaleString();
  return String(n);
}

// ─── API response helpers ──────────────────────────────────────────────────────
export function apiSuccess<T>(data: T, status = 200) {
  return Response.json({ success: true, data }, { status });
}

export function apiError(message: string, status = 400) {
  return Response.json({ success: false, error: message }, { status });
}
