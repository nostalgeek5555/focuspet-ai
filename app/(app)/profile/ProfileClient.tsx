"use client";
// app/(app)/profile/ProfileClient.tsx

import { useState, useTransition } from "react";
import { signOut } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";
import type { Pet, Economy } from "@prisma/client";
import type { AppUser } from "@/types";
import { useEconomyStore } from "@/store";
import { formatCoins, STAGE_LABELS, getWellnessState } from "@/lib/utils";
import PetSVG from "@/components/pet/PetSVG";
import Chip from "@/components/ui/Chip";
import Card from "@/components/ui/Card";
import ProgressBar from "@/components/ui/ProgressBar";

interface ProfileClientProps {
  user:     AppUser;
  pet:      Pet | null;
  economy:  Economy | null;
}

const MENU_ITEMS = [
  { icon: "🧠", bg: "#F0E8FF", label: "AI Coach",      sub: "Weekly plan & insights",    href: "/coach"    },
  { icon: "📊", bg: "#DBEAFE", label: "Insights",       sub: "Your focus analytics",      href: "/insights" },
  { icon: "📋", bg: "#FEF3CD", label: "Smart Planner",  sub: "AI goal scheduler",         href: "/planner"  },
  { icon: "🐻", bg: "#E8F8F2", label: "Pet Detail",     sub: "Wellness & evolution",      href: "#"         },
  { icon: "🏆", bg: "#FEF3CD", label: "Achievements",   sub: "0 unlocked",                href: "#"         },
  { icon: "🏅", bg: "#FEF3CD", label: "Leaderboard",    sub: "Unlocks at Level 10",       href: "#"         },
];

export default function ProfileClient({ user, pet, economy }: ProfileClientProps) {
  const [isPending, startTransition] = useTransition();
  const economyData = useEconomyStore((s) => s.economy);
  const activeEcon  = economyData ?? economy;
  const wellness    = pet ? getWellnessState(pet) : "happy";

  const xpPct = activeEcon
    ? Math.round((activeEcon.xp / activeEcon.xpToNext) * 100)
    : 0;

  function handleSignOut() {
    startTransition(async () => {
      await signOut({ callbackUrl: "/login" });
    });
  }

  return (
    <div className="flex flex-col h-full bg-[#F5F5F0]">
      {/* Header banner */}
      <div
        className="px-5 pt-8 pb-5 flex-shrink-0"
        style={{ background: "linear-gradient(135deg,#052e1c,#0F6E56,#1D9E75)" }}
      >
        <div className="flex items-center gap-3.5 mb-4">
          {/* Avatar */}
          {user.image ? (
            <Image
              src={user.image}
              alt={user.name ?? "Avatar"}
              width={56}
              height={56}
              className="rounded-full border-2 border-white/30"
            />
          ) : (
            <div className="w-14 h-14 rounded-full bg-white/20 flex items-center justify-center text-[22px] font-extrabold text-white border-2 border-white/30">
              {(user.name ?? "T")[0].toUpperCase()}
            </div>
          )}
          <div>
            <p className="text-[18px] font-extrabold text-white">{user.name ?? "Trainer"}</p>
            <p className="text-[12px] text-white/60 font-medium">
              Level {activeEcon?.level ?? 1} · {activeEcon?.streak ?? 0} day streak 🔥
            </p>
            {user.isPremium ? (
              <span className="inline-flex items-center gap-1 bg-[#F0E8FF] border border-purple-200 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold text-purple-700 mt-1">
                👑 Premium
              </span>
            ) : (
              <Link href="/premium">
                <span className="inline-flex items-center gap-1 bg-white/15 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold text-white/70 mt-1 cursor-pointer hover:bg-white/25">
                  Upgrade to Premium →
                </span>
              </Link>
            )}
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-4 gap-2">
          {[
            { v: `${Math.round((activeEcon?.totalFocusMin ?? 0) / 60 * 10) / 10}h`, l: "Focus" },
            { v: String(activeEcon?.streak ?? 0),          l: "Streak",   color: "#FCA5A5" },
            { v: formatCoins(activeEcon?.coins ?? 0),      l: "Coins",    color: "#FCD34D" },
            { v: `Lv.${activeEcon?.level ?? 1}`,           l: "Level",    color: "#6EE7B7" },
          ].map((s) => (
            <div key={s.l} className="bg-white/10 rounded-xl py-2.5 px-1.5 text-center">
              <p className="text-[15px] font-extrabold" style={{ color: s.color ?? "white" }}>{s.v}</p>
              <p className="text-[9px] text-white/50 font-bold mt-0.5">{s.l}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Scrollable body */}
      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
        {/* Pet summary */}
        <Card>
          <div className="flex items-center gap-3">
            <PetSVG
              width={72}
              height={76}
              petId={pet?.petId ?? 1}
              stage={pet?.stage ?? "SPROUT"}
              wellness={wellness}
            />
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[15px] font-extrabold text-gray-900">{pet?.name ?? "Minty"}</span>
                <Chip variant="green">{STAGE_LABELS[pet?.stage ?? "SPROUT"]}</Chip>
              </div>
              <div className="space-y-1.5">
                {[
                  { l: "Hunger",  v: pet?.hunger  ?? 78, c: "#E74C3C" },
                  { l: "Mood",    v: pet?.mood    ?? 92, c: "#1D9E75" },
                  { l: "Energy",  v: pet?.energy  ?? 65, c: "#F0B429" },
                  { l: "Hygiene", v: pet?.hygiene ?? 88, c: "#3498DB" },
                ].map((b) => (
                  <div key={b.l} className="flex items-center gap-2">
                    <span className="text-[10px] text-gray-400 font-semibold w-12">{b.l}</span>
                    <ProgressBar value={b.v} color={b.c} height={4} className="flex-1" />
                    <span className="text-[10px] font-bold w-8 text-right" style={{ color: b.c }}>{b.v}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* XP progress */}
          <div className="mt-3 pt-3 border-t border-gray-50">
            <div className="flex justify-between mb-1">
              <span className="text-[12px] font-bold text-gray-500">Level {activeEcon?.level ?? 1}</span>
              <span className="text-[11px] text-gray-300">{activeEcon?.xp ?? 0} / {activeEcon?.xpToNext ?? 500} XP</span>
            </div>
            <ProgressBar value={xpPct} />
            <p className="text-[10px] text-gray-300 mt-1">Evolves to 🌸 Bloom at Level 10</p>
          </div>
        </Card>

        {/* Menu items */}
        <Card className="p-0 divide-y divide-gray-50">
          {MENU_ITEMS.map((item) => (
            <Link key={item.label} href={item.href}>
              <div className="flex items-center gap-3 px-4 py-3.5 hover:bg-gray-50 transition-colors">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 text-[18px]"
                  style={{ background: item.bg }}
                >
                  {item.icon}
                </div>
                <div className="flex-1">
                  <p className="text-[14px] font-bold text-gray-900">{item.label}</p>
                  <p className="text-[11px] text-gray-400 mt-0.5">{item.sub}</p>
                </div>
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="#CCC" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 3l4 4-4 4"/>
                </svg>
              </div>
            </Link>
          ))}
        </Card>

        {/* Premium upsell */}
        {!user.isPremium && (
          <Link href="/premium">
            <div
              className="flex items-center gap-3 rounded-[20px] p-4 cursor-pointer"
              style={{ background: "linear-gradient(135deg,#2D1B69,#5B21B6)" }}
            >
              <span className="text-[26px]">👑</span>
              <div className="flex-1">
                <p className="text-[14px] font-extrabold text-white">Upgrade to Premium</p>
                <p className="text-[11px] text-white/60 mt-0.5">AI Coach, all 4 pets · 7-day free trial</p>
              </div>
              <div className="bg-white/15 px-2.5 py-1.5 rounded-lg flex-shrink-0">
                <p className="text-[11px] font-extrabold text-white">Try Free</p>
              </div>
            </div>
          </Link>
        )}

        {/* Sign out */}
        <button
          onClick={handleSignOut}
          disabled={isPending}
          className="w-full py-3.5 rounded-2xl bg-red-50 text-red-700 font-extrabold text-[14px] hover:bg-red-100 transition-colors disabled:opacity-50"
        >
          {isPending ? "Signing out..." : "Sign Out"}
        </button>

        <p className="text-[11px] text-gray-300 text-center pb-2">
          FocusPet v1.0.0 · Made with 💚 in Indonesia
        </p>
      </div>
    </div>
  );
}
