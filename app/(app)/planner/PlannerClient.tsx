"use client";
// app/(app)/planner/PlannerClient.tsx

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { WeekPlanDay } from "@/types";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { usePetStore } from "@/store";

export default function PlannerClient() {
  const router = useRouter();
  const petName = usePetStore((s) => s.pet?.name ?? "Minty");
  const [goal,     setGoal]     = useState("");
  const [deadline, setDeadline] = useState("");
  const [plan,     setPlan]     = useState<WeekPlanDay[] | null>(null);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState<string | null>(null);

  async function generate() {
    if (!goal.trim()) return;
    setLoading(true);
    setError(null);
    setPlan(null);

    try {
      const res  = await fetch("/api/ai/plan", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ goal: deadline ? `${goal} by ${deadline}` : goal }),
      });
      const data = await res.json();
      if (data.plan) {
        setPlan(data.plan);
      } else {
        setError("Failed to generate plan. Please try again.");
      }
    } catch {
      setError("Something went wrong. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col h-full bg-[#F5F5F0]">
      {/* Header */}
      <div className="flex items-center gap-2.5 px-5 pt-8 pb-3 flex-shrink-0">
        <button
          onClick={() => router.back()}
          className="w-9 h-9 rounded-xl bg-gray-100 flex items-center justify-center"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#555" strokeWidth="2" strokeLinecap="round">
            <path d="M10 12.5L5.5 8 10 3.5"/>
          </svg>
        </button>
        <h1 className="flex-1 text-[17px] font-extrabold text-gray-900">Smart Planner</h1>
        <span className="bg-[#F0E8FF] border border-purple-200 rounded-full px-3 py-1 text-[11px] font-extrabold text-purple-700">
          👑 AI
        </span>
      </div>

      <div className="flex-1 overflow-y-auto px-5 pb-5 space-y-4">
        {/* Info banner */}
        <div className="rounded-2xl bg-gradient-to-r from-[#F0E8FF] to-[#DBEAFE] p-4">
          <p className="text-[11px] font-extrabold text-purple-700 mb-1">🧠 AI SCHEDULE GENERATOR</p>
          <p className="text-[12px] text-purple-600 font-medium leading-relaxed">
            Tell {petName} your goal and she&apos;ll build an optimised daily plan based on your focus patterns.
          </p>
        </div>

        {/* Form */}
        <div className="space-y-3">
          <div>
            <label className="text-[12px] font-bold text-gray-400 mb-1.5 block">
              Your goal
            </label>
            <input
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder="e.g. Finish my game design doc"
              className="w-full px-4 py-3.5 rounded-2xl border-2 border-gray-200 text-[14px] font-semibold text-gray-800 placeholder:text-gray-300 focus:outline-none focus:border-teal-400 transition-colors"
            />
          </div>
          <div>
            <label className="text-[12px] font-bold text-gray-400 mb-1.5 block">
              Deadline <span className="font-medium text-gray-300">(optional)</span>
            </label>
            <input
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              placeholder="e.g. this Friday, March 31"
              className="w-full px-4 py-3.5 rounded-2xl border-2 border-gray-200 text-[14px] font-semibold text-gray-800 placeholder:text-gray-300 focus:outline-none focus:border-teal-400 transition-colors"
            />
          </div>

          {error && (
            <div className="rounded-2xl bg-red-50 px-4 py-3 text-[13px] font-semibold text-red-700">
              {error}
            </div>
          )}

          <Button
            onClick={generate}
            disabled={!goal.trim() || loading}
            loading={loading}
          >
            {loading ? `${petName} is planning...` : "Generate My Plan →"}
          </Button>
        </div>

        {/* Generated plan */}
        {plan && (
          <Card>
            <p className="text-[11px] font-extrabold text-teal-500 tracking-widest uppercase mb-3">
              📋 YOUR AI SCHEDULE
            </p>
            <div className="space-y-2.5">
              {plan.map((day, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="w-5 h-5 rounded-md border-2 border-gray-200 mt-0.5 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="text-[13px] font-bold text-gray-900">
                      {day.day} — {day.sessions} × {day.duration}min
                    </p>
                    <p className="text-[11px] text-gray-400 mt-0.5">{day.task}</p>
                  </div>
                </div>
              ))}
            </div>
            <Link href="/focus">
              <Button className="mt-4">⏱ Start First Session</Button>
            </Link>
          </Card>
        )}

        {/* Tips */}
        {!plan && !loading && (
          <div className="space-y-2">
            <p className="text-[12px] font-bold text-gray-400">Try these goals:</p>
            {[
              "Finish my thesis chapter by Friday",
              "Complete the UI design sprint",
              "Read 3 chapters of my book this week",
            ].map((suggestion) => (
              <button
                key={suggestion}
                onClick={() => setGoal(suggestion)}
                className="w-full text-left px-4 py-3 rounded-2xl bg-white shadow-sm text-[13px] font-semibold text-gray-600 hover:border-teal-200 hover:bg-teal-50 transition-colors border-2 border-transparent"
              >
                &ldquo;{suggestion}&rdquo;
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
