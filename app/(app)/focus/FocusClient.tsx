"use client";
// app/(app)/focus/FocusClient.tsx
// Three phases: setup → active/paused → done

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { Stage } from "@prisma/client";
import { useFocusStore, useEconomyStore, useUIStore } from "@/store";
import { useTimer } from "@/hooks/useTimer";
import { formatTimer, calculateRewards } from "@/lib/utils";
import { completeSessionAction } from "@/actions/session";
import PetSVG from "@/components/pet/PetSVG";
import Button from "@/components/ui/Button";

interface FocusClientProps {
  petId:    number;
  petStage: Stage;
  petName:  string;
}

const PET_EMOJI: Record<number, string> = { 1: "🐻", 2: "🐰", 3: "🦊", 4: "🐼" };

const DURATIONS = [15, 25, 50] as const;
const CATEGORIES = [
  { value: "study",    emoji: "📖", label: "Study"    },
  { value: "work",     emoji: "💼", label: "Work"     },
  { value: "creative", emoji: "🎨", label: "Creative" },
  { value: "reading",  emoji: "📚", label: "Reading"  },
] as const;

export default function FocusClient({ petId, petStage, petName }: FocusClientProps) {
  useTimer(); // drives the countdown

  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [aiInsight, setAiInsight] = useState<string | null>(null);

  const petEmoji = PET_EMOJI[petId] ?? "🐾";

  const phase     = useFocusStore((s) => s.phase);
  const remaining = useFocusStore((s) => s.remainingSeconds);
  const total     = useFocusStore((s) => s.totalSeconds);
  const dur       = useFocusStore((s) => s.durationMin);
  const mode      = useFocusStore((s) => s.mode);
  const category  = useFocusStore((s) => s.category);
  const task      = useFocusStore((s) => s.task);
  const reward    = useFocusStore((s) => s.reward);

  const configure  = useFocusStore((s) => s.configure);
  const start      = useFocusStore((s) => s.start);
  const pause      = useFocusStore((s) => s.pause);
  const resume     = useFocusStore((s) => s.resume);
  const finish     = useFocusStore((s) => s.finish);
  const setReward  = useFocusStore((s) => s.setReward);
  const reset      = useFocusStore((s) => s.reset);

  const addXP      = useEconomyStore((s) => s.addXP);
  const addCoins   = useEconomyStore((s) => s.addCoins);
  const showToast  = useUIStore((s) => s.showToast);

  // Pre-calculate rewards for preview
  const preview = calculateRewards(dur);
  const pct     = total > 0 ? ((total - remaining) / total) * 100 : 0;
  const circ    = 2 * Math.PI * 88;

  // When phase transitions to "done", save to DB
  useEffect(() => {
    if (phase !== "done" || reward) return;

    const xp    = calculateRewards(dur).xp;
    const coins = calculateRewards(dur).coins;

    addXP(xp);
    addCoins(coins);
    setReward({ xp, coins, moodBoost: calculateRewards(dur).moodBoost });

    startTransition(async () => {
      const result = await completeSessionAction({ durationMin: dur, mode, category, task });
      if (!result.success) {
        showToast("Failed to save session", "error");
      } else {
        if (result.levelUp) showToast(`🎉 Level up! You're now Level ${result.newLevel}!`);
      }
    });

    const controller = new AbortController();
    fetch("/api/ai/insights", {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify({ durationMin: dur, category }),
      signal:  controller.signal,
    })
      .then((r) => r.json())
      .then((d) => setAiInsight(d.insight ?? null))
      .catch((e) => { if (e.name !== "AbortError") console.error(e); });

    return () => controller.abort();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  // ── SETUP PHASE ──────────────────────────────────────────────────────────────
  if (phase === "setup") {
    return (
      <div className="flex flex-col h-full bg-[#F5F5F0]">
        <div className="flex items-center gap-2.5 px-5 pt-8 pb-3 flex-shrink-0">
          <button onClick={() => router.back()} className="w-9 h-9 rounded-xl bg-gray-100 flex items-center justify-center">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#555" strokeWidth="2" strokeLinecap="round"><path d="M10 12.5L5.5 8 10 3.5"/></svg>
          </button>
          <h1 className="text-[17px] font-extrabold text-gray-900">Focus Session</h1>
        </div>

        <div className="flex-1 overflow-y-auto px-5 pb-5 space-y-4">
          {/* Duration */}
          <div>
            <p className="text-[11px] font-extrabold text-gray-300 tracking-widest uppercase mb-2">DURATION</p>
            <div className="flex gap-2">
              {DURATIONS.map((d) => (
                <button
                  key={d}
                  onClick={() => configure({ durationMin: d, mode, category, task })}
                  className={`flex-1 py-3 rounded-2xl font-extrabold text-[14px] transition-colors ${
                    dur === d ? "bg-teal-400 text-white" : "bg-[#E8F8F2] text-teal-600"
                  }`}
                >
                  {d}m
                </button>
              ))}
            </div>
          </div>

          {/* Category */}
          <div>
            <p className="text-[11px] font-extrabold text-gray-300 tracking-widest uppercase mb-2">CATEGORY</p>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((c) => (
                <button
                  key={c.value}
                  onClick={() => configure({ durationMin: dur, mode, category: c.value, task })}
                  className={`px-3.5 py-1.5 rounded-full font-extrabold text-[12px] transition-colors ${
                    category === c.value
                      ? "bg-teal-400 text-white"
                      : "bg-gray-100 text-gray-500"
                  }`}
                >
                  {c.emoji} {c.label}
                </button>
              ))}
            </div>
          </div>

          {/* Task */}
          <div>
            <p className="text-[11px] font-extrabold text-gray-300 tracking-widest uppercase mb-2">WHAT ARE YOU WORKING ON?</p>
            <input
              value={task}
              onChange={(e) => configure({ durationMin: dur, mode, category, task: e.target.value })}
              placeholder="e.g. Chapter 3, Sprint planning..."
              className="w-full px-4 py-3.5 rounded-2xl border-2 border-gray-200 text-[14px] font-semibold text-gray-800 placeholder:text-gray-300 focus:outline-none focus:border-teal-400 transition-colors"
            />
          </div>

          {/* Rewards preview */}
          <div className="rounded-[22px] bg-white shadow-sm p-4">
            <p className="text-[11px] font-extrabold text-gray-300 tracking-widest uppercase mb-3">YOU&apos;LL EARN</p>
            <div className="flex justify-around text-center">
              <div>
                <p className="text-[17px] font-extrabold text-[#7A5200]">+{preview.xp} XP</p>
                <p className="text-[10px] text-gray-300">evolves pet</p>
              </div>
              <div className="w-px bg-gray-100" />
              <div>
                <p className="text-[17px] font-extrabold text-teal-400">+{preview.coins} 🪙</p>
                <p className="text-[10px] text-gray-300">coins</p>
              </div>
              <div className="w-px bg-gray-100" />
              <div>
                <p className="text-[17px] font-extrabold text-pink-500">+{preview.moodBoost} 💜</p>
                <p className="text-[10px] text-gray-300">pet mood</p>
              </div>
            </div>
          </div>

          <Button onClick={start}>▶ Start Session</Button>
        </div>
      </div>
    );
  }

  // ── ACTIVE / PAUSED PHASE ────────────────────────────────────────────────────
  if (phase === "active" || phase === "paused") {
    return (
      <div className="flex flex-col h-full bg-[#0a0c14] items-center justify-between px-5 py-10">
        {/* Mode label */}
        <div className="text-center">
          <p className="text-[11px] font-bold text-white/40 tracking-[.16em] uppercase">🍅 POMODORO</p>
          <p className="text-[11px] text-white/30 font-semibold mt-0.5">{dur} min · {category}</p>
        </div>

        {/* Timer ring */}
        <div className="relative w-[200px] h-[200px] flex items-center justify-center">
          <svg width="200" height="200" className="absolute">
            <circle cx="100" cy="100" r="88" stroke="rgba(255,255,255,.08)" strokeWidth="10" fill="none" />
            <circle
              cx="100" cy="100" r="88"
              stroke="#1D9E75" strokeWidth="10" fill="none"
              strokeDasharray={circ}
              strokeDashoffset={circ * (1 - pct / 100)}
              strokeLinecap="round"
              transform="rotate(-90 100 100)"
              style={{ transition: "stroke-dashoffset .5s linear" }}
            />
          </svg>
          <div className="text-center z-10">
            <p className="text-[42px] font-extrabold text-white tabular-nums tracking-tight leading-none">
              {formatTimer(remaining)}
            </p>
            <p className="text-[11px] text-white/40 font-bold tracking-widest uppercase mt-1">focus</p>
          </div>
        </div>

        {/* Pet studying */}
        <div className="animate-pet-bounce">
          <PetSVG width={100} height={107} petId={petId} stage={petStage} studying />
        </div>

        <p className="text-[11px] text-white/30 font-semibold">{petEmoji} {petName} is studying with you</p>

        {/* Controls */}
        <div className="flex gap-3">
          <button
            onClick={phase === "active" ? pause : resume}
            className="px-6 py-3 rounded-full bg-white/10 border border-white/20 text-white/80 font-bold text-[14px]"
          >
            {phase === "active" ? "⏸ Pause" : "▶ Resume"}
          </button>
          <button
            onClick={finish}
            className="px-6 py-3 rounded-full border border-white/15 text-white/40 font-bold text-[14px]"
          >
            End
          </button>
        </div>
      </div>
    );
  }

  // ── DONE PHASE ───────────────────────────────────────────────────────────────
  return (
    <div className="flex flex-col h-full bg-[#F5F5F0]">
      <div className="px-5 pt-8 pb-1 text-center flex-shrink-0">
        <p className="text-[11px] font-extrabold text-teal-400 tracking-widest uppercase">SESSION COMPLETE</p>
        <h2 className="text-[22px] font-extrabold text-gray-900 mt-1">Amazing work! 🎉</h2>
      </div>

      <div className="flex-1 overflow-y-auto px-5 pb-5 space-y-3">
        {/* Pet celebrating */}
        <div className="text-center">
          <div className="animate-bounce inline-block">
            <PetSVG width={120} height={128} petId={petId} stage={petStage} celebrating />
          </div>
        </div>

        {/* Rewards */}
        <div className="rounded-[22px] bg-white shadow-sm p-4">
          <p className="text-[11px] font-extrabold text-gray-300 tracking-widest uppercase mb-3">REWARDS EARNED</p>
          <div className="flex justify-around text-center">
            {[
              { bg: "#FEF3CD", emoji: "⭐", value: `+${reward?.xp ?? preview.xp} XP`,      color: "#7A5200" },
              { bg: "#E1F5EE", emoji: "🪙", value: `+${reward?.coins ?? preview.coins}`,    color: "#1D9E75" },
              { bg: "#F0E8FF", emoji: "💜", value: `+${reward?.moodBoost ?? preview.moodBoost}`, color: "#5B21B6" },
            ].map((r) => (
              <div key={r.value}>
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-[24px] mx-auto mb-1.5" style={{ background: r.bg }}>{r.emoji}</div>
                <p className="text-[17px] font-extrabold" style={{ color: r.color }}>{r.value}</p>
              </div>
            ))}
          </div>
        </div>

        {/* AI Insight */}
        <div className="rounded-2xl bg-[#F0E8FF] p-3.5">
          <p className="text-[10px] font-extrabold text-[#5B21B6] tracking-widest uppercase mb-1.5">🧠 MINTY&apos;S INSIGHT</p>
          <p className="text-[13px] font-semibold text-[#4C1D95] leading-relaxed">
            {aiInsight ?? <span className="text-[#7C3AED]/40">Loading insight...</span>}
          </p>
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <button
            onClick={reset}
            className="flex-1 py-3.5 rounded-2xl border-2 border-teal-400 text-teal-400 font-extrabold text-[14px]"
          >
            Again
          </button>
          <Button onClick={() => { reset(); router.push("/home"); }} className="flex-1 py-3.5">
            Home 🏠
          </Button>
        </div>
      </div>
    </div>
  );
}
