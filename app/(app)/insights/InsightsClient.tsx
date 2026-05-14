"use client";
// app/(app)/insights/InsightsClient.tsx

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import type { Economy } from "@prisma/client";
import { useEconomyStore } from "@/store";
import { formatMinutes } from "@/lib/utils";
import Card from "@/components/ui/Card";

interface InsightsClientProps {
  economy:         Economy | null;
  heatmap:         number[];   // 7 values Mon–Sun
  totalWeekMin:    number;
  weekSessionCount: number;
}

const DAYS    = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const HM_COLORS = ["#E1F5EE", "#9FE1CB", "#5DCAA5", "#1D9E75", "#0F6E56"];

export default function InsightsClient({
  economy,
  heatmap,
  totalWeekMin,
  weekSessionCount,
}: InsightsClientProps) {
  const router     = useRouter();
  const economyData = useEconomyStore((s) => s.economy);
  const activeEcon  = economyData ?? economy;

  const [summary, setSummary] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/ai/insights", {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify({ type: "weekly", sessions: weekSessionCount, totalMin: totalWeekMin }),
      signal:  controller.signal,
    })
      .then((r) => r.json())
      .then((d) => setSummary(d.insight ?? null))
      .catch((e) => { if (e.name !== "AbortError") console.error(e); });
    return () => controller.abort();
  }, [weekSessionCount, totalWeekMin]);

  const maxHeat = Math.max(...heatmap, 1);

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
        <h1 className="text-[17px] font-extrabold text-gray-900">Weekly Insights</h1>
      </div>

      <div className="flex-1 overflow-y-auto px-5 pb-5 space-y-3">
        {/* AI Summary */}
        <div className="rounded-2xl p-4" style={{ background: "linear-gradient(135deg,#DBEAFE,#EFF6FF)" }}>
          <p className="text-[10px] font-extrabold text-blue-700 tracking-widest uppercase mb-1.5">
            📊 AI WEEKLY SUMMARY
          </p>
          <p className="text-[13px] font-semibold text-blue-900 leading-relaxed">
            {summary ?? <span className="text-blue-400/50">Analysing your patterns...</span>}
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-2.5">
          {[
            { v: formatMinutes(totalWeekMin),       l: "This week",    color: "#1D9E75" },
            { v: String(weekSessionCount),           l: "Sessions",     color: "#222"    },
            { v: `${activeEcon?.streak ?? 0}d 🔥`,  l: "Streak",       color: "#E74C3C" },
          ].map((s) => (
            <div key={s.l} className="bg-[#F8F8F6] rounded-2xl py-3 px-2.5 text-center">
              <p className="text-[20px] font-extrabold" style={{ color: s.color }}>{s.v}</p>
              <p className="text-[10px] font-bold text-gray-400 mt-1 uppercase tracking-wide">{s.l}</p>
            </div>
          ))}
        </div>

        {/* Heatmap */}
        <Card>
          <p className="text-[11px] font-extrabold text-gray-300 tracking-widest uppercase mb-3">
            FOCUS HEATMAP · THIS WEEK
          </p>
          <div className="flex gap-1.5 items-end h-[72px]">
            {heatmap.map((count, i) => {
              const level = Math.min(4, Math.round((count / maxHeat) * 4));
              const h     = Math.max(8, (count / maxHeat) * 64);
              return (
                <div key={i} className="flex-1 flex flex-col items-center gap-1">
                  <div
                    className="w-full rounded-[4px] transition-all"
                    style={{ height: h, background: HM_COLORS[level] ?? HM_COLORS[0] }}
                  />
                  <span className="text-[9px] text-gray-300 font-bold">{DAYS[i]}</span>
                </div>
              );
            })}
          </div>
          {/* Legend */}
          <div className="flex items-center gap-2 justify-end mt-2 text-[10px] text-gray-300 font-semibold">
            <div className="w-2.5 h-2.5 rounded-sm bg-[#E1F5EE]" />Low
            <div className="w-2.5 h-2.5 rounded-sm bg-[#5DCAA5]" />Mid
            <div className="w-2.5 h-2.5 rounded-sm bg-[#0F6E56]" />Peak
          </div>
        </Card>

        {/* Peak hours (static for now — Phase 4 will make this dynamic) */}
        <Card>
          <p className="text-[11px] font-extrabold text-gray-300 tracking-widest uppercase mb-3">
            PEAK FOCUS HOURS
          </p>
          <div className="flex gap-0.5 items-end h-12">
            {[1,2,4,5,4,3,2,1,3,4,5,4,2,1,1,2,3,2,1,1,1,1,1,1].map((v, i) => (
              <div
                key={i}
                className="flex-1 rounded-sm"
                style={{
                  height:     `${(v / 5) * 48}px`,
                  background: i >= 8 && i <= 10 ? "#1D9E75" : "#E8F8F2",
                }}
              />
            ))}
          </div>
          <div className="flex justify-between mt-1.5">
            <span className="text-[10px] text-gray-300">12am</span>
            <span className="text-[10px] font-bold text-teal-400">Peak: 9–10 AM</span>
            <span className="text-[10px] text-gray-300">11pm</span>
          </div>
        </Card>

        {/* Level progress */}
        <div className="rounded-2xl bg-[#F0FFF4] p-4">
          <p className="text-[10px] font-extrabold text-green-700 tracking-widest uppercase mb-2">
            💡 NEXT WEEK TIP
          </p>
          <p className="text-[13px] font-semibold text-green-800 leading-relaxed">
            Schedule your hardest task in your first session — your peak window is 9–10 AM! 🌅
          </p>
        </div>

        {/* Total stats */}
        <Card>
          <p className="text-[11px] font-extrabold text-gray-300 tracking-widest uppercase mb-3">
            ALL TIME
          </p>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: "Total sessions",   value: String(activeEcon?.totalSessions ?? 0)              },
              { label: "Total focus time", value: formatMinutes(activeEcon?.totalFocusMin ?? 0)        },
              { label: "Longest streak",   value: `${activeEcon?.longestStreak ?? 0} days`            },
              { label: "Current level",    value: `Level ${activeEcon?.level ?? 1}`                   },
            ].map((s) => (
              <div key={s.label} className="bg-[#F8F8F6] rounded-xl p-3">
                <p className="text-[16px] font-extrabold text-gray-900">{s.value}</p>
                <p className="text-[10px] text-gray-400 font-semibold mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
