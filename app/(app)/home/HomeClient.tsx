"use client";
// app/(app)/home/HomeClient.tsx

import { useEffect, useState } from "react";
import Link from "next/link";
import type { Pet, Economy, DailyGoal, FocusSession } from "@prisma/client";
import { usePetStore, useEconomyStore, useUIStore } from "@/store";
import { getWellnessState, STAGE_LABELS, formatCoins } from "@/lib/utils";
import PetSVG from "@/components/pet/PetSVG";
import ProgressBar from "@/components/ui/ProgressBar";
import Chip from "@/components/ui/Chip";
import Card from "@/components/ui/Card";

type RecentSession = Pick<FocusSession, "id" | "durationMin" | "category" | "task" | "xpEarned" | "completedAt">;

interface HomeClientProps {
  userName:       string;
  pet:            Pet | null;
  economy:        Economy | null;
  dailyGoal:      DailyGoal | null;
  recentSessions: RecentSession[];
}

const CATEGORY_ICONS: Record<string, string> = {
  study:    "📖",
  work:     "💼",
  creative: "🎨",
  reading:  "📚",
};

const NEXT_STAGE: Record<string, { label: string; level: number }> = {
  SPROUT:   { label: STAGE_LABELS.BLOOM,    level: 10  },
  BLOOM:    { label: STAGE_LABELS.RADIANT,  level: 25  },
  RADIANT:  { label: STAGE_LABELS.LUMINARY, level: 50  },
  LUMINARY: { label: "Max Stage",           level: 999 },
};

const CARE_ACTIONS = [
  { action: "feed"  as const, emoji: "🍎", label: "Feed"  },
  { action: "play"  as const, emoji: "🎾", label: "Play"  },
  { action: "sleep" as const, emoji: "😴", label: "Sleep" },
  { action: "bath"  as const, emoji: "🛁", label: "Bath"  },
];

export default function HomeClient({
  userName,
  pet,
  economy,
  dailyGoal,
  recentSessions,
}: HomeClientProps) {
  const petState    = usePetStore();
  const economyData = useEconomyStore((s) => s.economy);
  const xpProgress  = useEconomyStore((s) => s.xpProgress);
  const showToast   = useUIStore((s) => s.showToast);

  const [greeting, setGreeting] = useState("");

  // Set greeting based on time
  useEffect(() => {
    const h = new Date().getHours();
    if (h < 12) setGreeting("Good morning");
    else if (h < 17) setGreeting("Good afternoon");
    else setGreeting("Good evening");
  }, []);

  const [clockTime, setClockTime] = useState("");
  useEffect(() => {
    function updateClock() {
      setClockTime(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
    }
    updateClock();
    const id = setInterval(updateClock, 1000);
    return () => clearInterval(id);
  }, []);

  const activePet  = petState.pet ?? pet;
  const activeEcon = economyData ?? economy;
  const wellness   = activePet ? getWellnessState(activePet) : "happy";

  const currentStage   = activePet?.stage ?? "SPROUT";
  const nextStage      = NEXT_STAGE[currentStage];
  const evolveProgress = nextStage.level < 999
    ? Math.min(100, ((activeEcon?.level ?? 1) / nextStage.level) * 100)
    : 100;
  const levelsLeft     = Math.max(0, nextStage.level - (activeEcon?.level ?? 1));

  const wellnessLabel: Record<string, string> = {
    happy:    "😊 Happy",
    neutral:  "😐 Neutral",
    sad:      "😢 Sad",
    critical: "💀 Critical",
  };

  const goalPct = dailyGoal && dailyGoal.targetSessions > 0
    ? Math.min(100, (dailyGoal.completedToday / dailyGoal.targetSessions) * 100)
    : 0;

  async function handleCare(action: "feed" | "play" | "sleep" | "bath") {
    await petState.care(action);
    if (petState.lastCareToast) showToast(petState.lastCareToast);
  }

  return (
    <div className="flex flex-col h-full overflow-y-auto bg-[#F5F5F0]">
      {/* Status bar */}
      <div className="flex justify-between items-center px-5 pt-8 pb-1 flex-shrink-0">
        <span className="text-[11px] font-extrabold text-gray-400">{clockTime}</span>
        <Link
          href="/shop"
          className="flex items-center gap-1.5 bg-[#FEF3CD] px-3 py-1.5 rounded-full"
        >
          <span className="w-2.5 h-2.5 rounded-full bg-[#F0B429]" />
          <span className="text-[12px] font-extrabold text-[#7A5200]">
            {formatCoins(activeEcon?.coins ?? 0)}
          </span>
        </Link>
      </div>

      {/* Header */}
      <div className="px-5 pb-3 flex-shrink-0">
        <p className="text-[11px] font-bold text-gray-300 tracking-widest uppercase">
          {greeting},
        </p>
        <h1 className="text-[20px] font-black text-gray-900">{userName} 👋</h1>
      </div>

      <div className="flex-1 overflow-y-auto px-5 pb-4 space-y-3">
        {/* XP card */}
        <div className="rounded-[22px] bg-teal-400 p-4">
          <div className="flex justify-between items-center mb-2">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-white/25 flex items-center justify-center text-[11px] font-extrabold text-white">
                {activeEcon?.level ?? 1}
              </div>
              <span className="text-[13px] font-bold text-white">Focused Scholar</span>
            </div>
            <span className="text-[11px] font-semibold text-white/70">
              {activeEcon?.xp ?? 0} / {activeEcon?.xpToNext ?? 500} XP
            </span>
          </div>
          <ProgressBar value={xpProgress || ((activeEcon?.xp ?? 0) / (activeEcon?.xpToNext ?? 500)) * 100} color="white" height={7} className="bg-white/20" />
        </div>

        {/* Pet card */}
        <Card>
          {/* Pet header */}
          <div className="flex justify-between items-center mb-2">
            <div className="flex items-center gap-2">
              <span className="text-[16px] font-extrabold text-gray-900">{activePet?.name ?? "Minty"}</span>
              <Link href="/profile">
                <Chip variant="green">{STAGE_LABELS[activePet?.stage ?? "SPROUT"]}</Chip>
              </Link>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-extrabold px-2.5 py-1 rounded-[10px] bg-[#E8F8F2] text-teal-500">
                {wellnessLabel[wellness]}
              </span>
              <Chip variant="gold">Lv. {activeEcon?.level ?? 1}</Chip>
            </div>
          </div>

          {/* Evolution progress */}
          <div className="bg-[#F8F8F6] rounded-xl p-2.5 mb-3">
            <div className="flex justify-between items-center mb-1.5">
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] font-extrabold text-gray-500">Evolving to</span>
                <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-[#FDE8F8] text-[#7C2D6F]">
                  {nextStage.label}
                </span>
              </div>
              {nextStage.level < 999 && (
                <span className="text-[11px] font-extrabold text-teal-400">
                  Lv.{nextStage.level} required
                </span>
              )}
            </div>
            <ProgressBar value={evolveProgress} height={6} />
            <p className="text-[10px] text-gray-300 font-semibold mt-1">
              {levelsLeft > 0
                ? `${levelsLeft} more level${levelsLeft !== 1 ? "s" : ""} to evolve`
                : currentStage === "LUMINARY" ? "Maximum stage reached! 👑" : "Ready to evolve!"}
            </p>
          </div>

          {/* Wellness bars */}
          <div className="flex gap-2 mb-4">
            {[
              { label: "Hunger",  val: activePet?.hunger  ?? 78, color: "#E74C3C" },
              { label: "Mood",    val: activePet?.mood    ?? 92, color: "#1D9E75" },
              { label: "Energy",  val: activePet?.energy  ?? 65, color: "#F0B429" },
              { label: "Hygiene", val: activePet?.hygiene ?? 88, color: "#3498DB" },
            ].map((bar) => (
              <div key={bar.label} className="flex-1">
                <div className="flex justify-between mb-1">
                  <span className="text-[10px] text-gray-300 font-semibold">{bar.label}</span>
                  <span className="text-[10px] font-bold" style={{ color: bar.color }}>{bar.val}%</span>
                </div>
                <ProgressBar value={bar.val} color={bar.color} height={5} />
              </div>
            ))}
          </div>

          {/* Pet display */}
          <Link href="/profile">
            <div className="bg-[#E8F8F2] rounded-[18px] py-3 text-center cursor-pointer">
              <div className="animate-pet-bounce inline-block">
                <PetSVG
                  width={110}
                  height={118}
                  petId={activePet?.petId ?? 1}
                  stage={activePet?.stage ?? "SPROUT"}
                  wellness={wellness}
                />
              </div>
              <p className="text-[11px] font-bold text-teal-600 mt-1.5">Tap for pet details →</p>
            </div>
          </Link>

          {/* Care buttons */}
          <div className="grid grid-cols-4 gap-2 mt-3">
            {CARE_ACTIONS.map(({ action, emoji, label }) => (
              <button
                key={action}
                onClick={() => handleCare(action)}
                className="flex flex-col items-center gap-0.5 py-2 rounded-xl bg-[#E8F8F2] hover:bg-[#D5F0E8] transition-colors"
              >
                <span className="text-[14px]">{emoji}</span>
                <span className="text-[9px] font-extrabold text-teal-600">{label}</span>
              </button>
            ))}
          </div>
        </Card>

        {/* Start focus CTA */}
        <Link href="/focus">
          <button className="w-full py-4 rounded-[22px] bg-teal-400 text-white font-extrabold text-[16px] hover:bg-teal-500 transition-colors">
            ⏱ Start Focus Session
          </button>
        </Link>

        {/* Daily goal */}
        <Card>
          <div className="flex justify-between items-center mb-2">
            <span className="text-[14px] font-extrabold text-gray-900">Today&apos;s Focus Goal</span>
            <Chip variant={goalPct >= 100 ? "green" : "gold"}>
              {dailyGoal?.completedToday ?? 0}/{dailyGoal?.targetSessions ?? 3} done
            </Chip>
          </div>
          <ProgressBar value={goalPct} />
          <p className="text-[11px] text-gray-400 mt-1.5 font-semibold">
            {goalPct >= 100
              ? "🎉 Daily goal complete! Amazing work!"
              : `${(dailyGoal?.targetSessions ?? 3) - (dailyGoal?.completedToday ?? 0)} more session${(dailyGoal?.targetSessions ?? 3) - (dailyGoal?.completedToday ?? 0) !== 1 ? "s" : ""} to hit your goal 💪`}
          </p>
        </Card>

        {/* Quick links */}
        <div className="grid grid-cols-3 gap-2">
          {[
            { href: "/coach",    bg: "#F0E8FF", color: "#5B21B6", label: "🧠 AI Coach"  },
            { href: "/insights", bg: "#DBEAFE", color: "#1E40AF", label: "📊 Insights"  },
            { href: "/planner",  bg: "#FEF3CD", color: "#7A5200", label: "📋 Planner"   },
          ].map((item) => (
            <Link key={item.href} href={item.href}>
              <div
                className="rounded-xl py-2.5 text-center text-[12px] font-extrabold cursor-pointer hover:opacity-80 transition-opacity"
                style={{ background: item.bg, color: item.color }}
              >
                {item.label}
              </div>
            </Link>
          ))}
        </div>

        {/* Streak */}
        <div
          className="flex items-center gap-3 rounded-[18px] px-4 py-3.5 cursor-pointer"
          style={{ background: "linear-gradient(135deg,#072818,#0F6E56)" }}
        >
          <div className="w-10 h-10 rounded-[14px] bg-white/10 flex items-center justify-center flex-shrink-0 text-[20px]">🎁</div>
          <div className="flex-1">
            <p className="text-[13px] font-extrabold text-white">Daily Login Bonus</p>
            <p className="text-[11px] text-white/55 font-medium mt-0.5">
              Day {activeEcon?.streak ?? 0} streak 🔥 · Keep it going!
            </p>
          </div>
          <div className="bg-[#F0B429] rounded-[10px] px-2.5 py-1">
            <p className="text-[11px] font-extrabold text-white">Claim</p>
          </div>
        </div>

        {/* Recent sessions */}
        {recentSessions.length > 0 && (
          <div>
            <p className="text-[15px] font-extrabold text-gray-900 mb-2">Recent Sessions</p>
            <Card className="p-0 divide-y divide-gray-50">
              {recentSessions.map((s) => (
                <div key={s.id} className="flex items-center gap-3 px-4 py-3">
                  <div className="w-9 h-9 rounded-xl bg-[#E8F8F2] flex items-center justify-center text-[16px] flex-shrink-0">
                    {CATEGORY_ICONS[s.category] ?? "📖"}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-bold text-gray-900 truncate">{s.task ?? s.category}</p>
                    <p className="text-[11px] text-gray-300 font-medium">{s.durationMin} min</p>
                  </div>
                  <Chip variant="gold">+{s.xpEarned} XP</Chip>
                </div>
              ))}
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
