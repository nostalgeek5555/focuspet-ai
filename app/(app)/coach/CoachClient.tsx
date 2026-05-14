"use client";
// app/(app)/coach/CoachClient.tsx

import { useState, useRef, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import type { Stage } from "@prisma/client";
import PetSVG from "@/components/pet/PetSVG";
import Card from "@/components/ui/Card";
import type { WeekPlanDay } from "@/types";

const PERSONALITY_BADGE: Record<number, { label: string; emoji: string }> = {
  1: { label: "Balanced",      emoji: "⚖️" },
  2: { label: "Streak Keeper", emoji: "🔥" },
  3: { label: "Deep Focus",    emoji: "🦊" },
  4: { label: "Coin Finder",   emoji: "💰" },
};

type Tab = "plan" | "chat" | "patterns";

interface Message { role: "user" | "assistant"; content: string }

interface CoachClientProps {
  petId:    number;
  petStage: Stage;
  petName:  string;
  level:    number;
  streak:   number;
}

const QUICK_PROMPTS = [
  "☀️ What to focus on today?",
  "📊 Analyse my patterns",
  "💡 Study tips for me",
  "🔥 How to protect my streak?",
];

export default function CoachClient({ petId, petStage, petName, level, streak }: CoachClientProps) {
  const router    = useRouter();
  const [tab, setTab] = useState<Tab>("plan");

  // ── Plan state ────────────────────────────────────────────────
  const [plan, setPlan]         = useState<WeekPlanDay[] | null>(null);
  const [planGoal, setPlanGoal] = useState("Finish GDD Zone 6 by Friday");
  const [planLoading, setPlanLoading] = useState(false);

  async function loadPlan(goal = planGoal, signal?: AbortSignal) {
    setPlanLoading(true);
    setPlan(null);
    try {
      const res  = await fetch("/api/ai/plan", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ goal }),
        signal,
      });
      const data = await res.json();
      if (data.plan) setPlan(data.plan);
    } catch (e) {
      if ((e as Error).name !== "AbortError") console.error(e);
    } finally {
      setPlanLoading(false);
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    // Load plan once on mount with initial planGoal value
    loadPlan(planGoal, controller.signal);
    return () => controller.abort();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // intentional empty deps: load once on mount

  // ── Chat state ────────────────────────────────────────────────
  const [messages,   setMessages]   = useState<Message[]>([]);
  const [chatInput,  setChatInput]  = useState("");
  const [chatBusy,   setChatBusy]   = useState(false);
  const chatInitedRef = useRef(false);
  const msgsEndRef = useRef<HTMLDivElement>(null);

  function scrollToBottom() {
    msgsEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }

  const initChat = useCallback(() => {
    if (chatInitedRef.current) return;
    chatInitedRef.current = true;
    const greetings: Record<number, string> = {
      1: `Hey there! 🐻 Ready to make today count? You're on Level ${level} with a ${streak}-day streak — let's build on that!`,
      2: `YOOO — ${streak}-day streak!! 🐰🔥 Don't break it today, let's go!!!`,
      3: `Hey. 🦊 Level ${level}, ${streak} days in. Want to go deep today?`,
      4: `Heyy! 🐼 Fun maths: 3 sessions today = +120 coins. Let's stack those rewards!`,
    };
    setMessages([{ role: "assistant", content: greetings[petId] ?? greetings[1] }]);
  }, [petId, level, streak]);

  useEffect(() => {
    if (tab === "chat") initChat();
  }, [tab, initChat]);

  useEffect(() => { scrollToBottom(); }, [messages]);

  async function sendMessage(text: string) {
    if (!text.trim() || chatBusy) return;
    setChatInput("");
    const newMessages: Message[] = [...messages, { role: "user", content: text }];
    setMessages(newMessages);
    setChatBusy(true);

    try {
      const res = await fetch("/api/ai/coach", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ messages: newMessages }),
      });

      if (!res.body) throw new Error("No stream");
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let reply = "";

      setMessages((prev) => [...prev, { role: "assistant", content: "" }]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        reply += decoder.decode(value, { stream: true });
        setMessages((prev) => [
          ...prev.slice(0, -1),
          { role: "assistant", content: reply },
        ]);
        scrollToBottom();
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Hmm, something went wrong. Try again in a moment!" },
      ]);
    } finally {
      setChatBusy(false);
    }
  }

  // ── Patterns state ────────────────────────────────────────────
  const [pattReply, setPattReply] = useState<string | null>(null);
  const [pattBusy,  setPattBusy]  = useState(false);

  async function askPattern(type: string) {
    if (pattBusy) return;
    setPattBusy(true);
    setPattReply(null);
    const prompts: Record<string, string> = {
      peak:      "My peak focus is 8-10 AM (73% of sessions). Give one actionable tip to maximise it. 2 sentences max.",
      struggle:  "I have 62% abandon rate on Tue 3-5 PM. Give a concrete strategy to fix or avoid it. 2 sentences max.",
      evolution: "I'm 2 levels from evolving to Bloom, needing ~4 sessions. Give motivational advice. 2 sentences max.",
      streak:    `I have a ${streak}-day streak. My best is 9. Give advice to push further. 2 sentences max.`,
    };
    const res  = await fetch("/api/ai/coach", {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify({ messages: [{ role: "user", content: prompts[type] }] }),
    });
    const text = await res.text();
    setPattReply(text);
    setPattBusy(false);
  }

  const badge = PERSONALITY_BADGE[petId] ?? PERSONALITY_BADGE[1];

  // ── RENDER ────────────────────────────────────────────────────
  return (
    <div className="flex flex-col h-full bg-[#F5F5F0]">
      {/* Status bar */}
      <div className="px-5 pt-8 pb-0 flex-shrink-0">
        <div className="flex items-center gap-2.5 mb-3">
          <button onClick={() => router.back()} className="w-9 h-9 rounded-xl bg-gray-100 flex items-center justify-center flex-shrink-0">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#555" strokeWidth="2" strokeLinecap="round"><path d="M10 12.5L5.5 8 10 3.5"/></svg>
          </button>
          <h1 className="flex-1 text-[17px] font-extrabold text-gray-900">AI Focus Coach</h1>
          <span className="bg-[#F0E8FF] border border-purple-200 rounded-full px-3 py-1 text-[11px] font-extrabold text-purple-700">👑 Premium</span>
        </div>

        {/* Pet header card */}
        <div className="rounded-[22px] px-4 py-4 flex gap-3 items-center mb-3" style={{ background: "linear-gradient(135deg,#1a0533,#3B0764)" }}>
          <div className="w-14 h-14 bg-white/10 rounded-[18px] flex items-center justify-center flex-shrink-0 overflow-hidden">
            <PetSVG width={48} height={52} petId={petId} stage={petStage} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[16px] font-extrabold text-white">{petName} Coach</span>
              <span className="bg-white/15 rounded-full px-2 py-0.5 text-[10px] font-extrabold text-white/85">{badge.emoji} {badge.label}</span>
            </div>
            <p className="text-[12px] text-white/55 font-medium">Level {level} · {streak}-day streak · Analyzing your patterns</p>
          </div>
        </div>
      </div>

      {/* Tab bar */}
      <div className="flex border-b border-gray-100 flex-shrink-0 bg-white">
        {(["plan", "chat", "patterns"] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 py-2.5 text-[12px] font-extrabold border-b-[2.5px] transition-colors ${
              tab === t ? "text-teal-400 border-teal-400" : "text-gray-300 border-transparent"
            }`}
          >
            {t === "plan" ? "📋 Week Plan" : t === "chat" ? `💬 Ask ${petName}` : "📊 Patterns"}
          </button>
        ))}
      </div>

      {/* ── PLAN TAB ── */}
      {tab === "plan" && (
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
          <div className="flex justify-between items-center">
            <p className="text-[14px] font-extrabold text-gray-900">Your Week Plan</p>
            <button
              onClick={() => loadPlan()}
              disabled={planLoading}
              className="text-[11px] font-extrabold text-purple-700 bg-[#F0E8FF] rounded-[10px] px-3 py-1.5 disabled:opacity-40"
            >
              ↺ Regenerate with AI
            </button>
          </div>

          <div className="rounded-[18px] bg-[#F0E8FF] p-4">
            <p className="text-[12px] font-bold text-purple-700 mb-3">Goal: {planGoal}</p>

            {planLoading ? (
              <div className="flex items-center gap-2 py-4 justify-center">
                <div className="flex gap-1">
                  {[0, 1, 2].map((i) => (
                    <span key={i} className="w-2 h-2 rounded-full bg-purple-500 animate-bounce" style={{ animationDelay: `${i * 0.2}s` }} />
                  ))}
                </div>
                <span className="text-[13px] font-semibold text-purple-600">{petName} is building your plan...</span>
              </div>
            ) : plan ? (
              <div className="space-y-2">
                {plan.map((day, i) => (
                  <div key={i} className="flex items-center gap-3 bg-white rounded-xl p-3">
                    <div className="w-5 h-5 rounded-md border-2 border-purple-300 flex-shrink-0" />
                    <div className="flex-1">
                      <p className="text-[13px] font-bold text-gray-900">{day.day} — {day.sessions}×{day.duration}min</p>
                      <p className="text-[11px] text-gray-400">{day.task}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : null}
          </div>

          <button className="w-full py-3 rounded-2xl bg-[#F0E8FF] text-purple-700 font-extrabold text-[14px]">
            + Set New Goal
          </button>
        </div>
      )}

      {/* ── CHAT TAB ── */}
      {tab === "chat" && (
        <div className="flex flex-col flex-1 overflow-hidden">
          {/* Quick prompts */}
          <div className="px-4 py-2 overflow-x-auto flex gap-2 flex-shrink-0 border-b border-gray-100">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                onClick={() => sendMessage(q)}
                disabled={chatBusy}
                className="flex-shrink-0 px-3.5 py-1.5 rounded-full border-2 border-gray-200 bg-white text-gray-500 text-[12px] font-bold disabled:opacity-40 hover:border-teal-300 transition-colors"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
            {messages.map((msg, i) => (
              <div key={i} className={`flex gap-2 ${msg.role === "user" ? "justify-end" : "items-end"}`}>
                {msg.role === "assistant" && (
                  <div className="w-8 h-8 rounded-[10px] bg-[#E8F8F2] flex items-center justify-center flex-shrink-0 overflow-hidden">
                    <PetSVG width={26} height={28} petId={petId} stage={petStage} />
                  </div>
                )}
                <div
                  className={`max-w-[82%] px-3.5 py-2.5 rounded-[18px] text-[13px] font-semibold leading-relaxed ${
                    msg.role === "user"
                      ? "bg-teal-400 text-white rounded-br-[4px]"
                      : "bg-white shadow-sm text-gray-800 rounded-bl-[4px]"
                  }`}
                >
                  {msg.role === "assistant" && (
                    <p className="text-[9px] font-extrabold text-teal-500 tracking-widest uppercase mb-1">{petName.toUpperCase()} SAYS</p>
                  )}
                  {msg.content || <span className="opacity-40">...</span>}
                </div>
              </div>
            ))}
            {chatBusy && messages.at(-1)?.role !== "assistant" && (
              <div className="flex gap-2 items-end">
                <div className="w-8 h-8 rounded-[10px] bg-[#E8F8F2] flex items-center justify-center flex-shrink-0 overflow-hidden">
                  <PetSVG width={26} height={28} petId={petId} stage={petStage} />
                </div>
                <div className="bg-white shadow-sm rounded-[18px] rounded-bl-[4px] px-4 py-3 flex gap-1 items-center">
                  {[0, 1, 2].map((i) => (
                    <span key={i} className="w-1.5 h-1.5 rounded-full bg-gray-300 animate-bounce" style={{ animationDelay: `${i * 0.2}s` }} />
                  ))}
                </div>
              </div>
            )}
            <div ref={msgsEndRef} />
          </div>

          {/* Input */}
          <div className="flex gap-2 px-4 py-2.5 pb-4 border-t border-gray-100 bg-white">
            <input
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(chatInput); } }}
              placeholder={`Ask ${petName} anything...`}
              disabled={chatBusy}
              className="flex-1 px-4 py-2.5 rounded-full border-2 border-gray-200 text-[14px] font-semibold focus:outline-none focus:border-teal-400 transition-colors disabled:opacity-50"
            />
            <button
              onClick={() => sendMessage(chatInput)}
              disabled={chatBusy || !chatInput.trim()}
              className="w-10 h-10 rounded-full bg-teal-400 flex items-center justify-center disabled:opacity-35"
            >
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M16 9L2 2l2.5 7L2 16l14-7z" fill="white"/></svg>
            </button>
          </div>
        </div>
      )}

      {/* ── PATTERNS TAB ── */}
      {tab === "patterns" && (
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
          <p className="text-[14px] font-extrabold text-gray-900">Your Focus Patterns</p>
          <Card className="p-0 divide-y divide-gray-50">
            {[
              { type: "peak",      emoji: "⚡", title: "Peak hours: 8–10 AM",         sub: "73% of sessions in this window",   btnBg: "#E8F8F2", btnColor: "#0F6E56" },
              { type: "struggle",  emoji: "😓", title: "Struggle zone: Tue 3–5 PM",   sub: "62% abandon rate",                 btnBg: "#FEE2E2", btnColor: "#991B1B" },
              { type: "evolution", emoji: "🌱", title: "Evolution: 2 levels to Bloom",sub: "~4 focused sessions away",          btnBg: "#FDE8F8", btnColor: "#7C2D6F" },
              { type: "streak",    emoji: "🔥", title: `Streak: ${streak} days strong`, sub: "Best: 9 sessions in a row",       btnBg: "#E8F8F2", btnColor: "#0F6E56" },
            ].map((p) => (
              <div key={p.type} className="flex items-center gap-3 px-4 py-3">
                <span className="text-[20px] w-9 text-center">{p.emoji}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-bold text-gray-900">{p.title}</p>
                  <p className="text-[11px] text-gray-300">{p.sub}</p>
                </div>
                <button
                  onClick={() => askPattern(p.type)}
                  disabled={pattBusy}
                  className="flex-shrink-0 text-[10px] font-extrabold px-2.5 py-1 rounded-lg disabled:opacity-40"
                  style={{ background: p.btnBg, color: p.btnColor }}
                >
                  Ask AI →
                </button>
              </div>
            ))}
          </Card>

          {/* Pattern AI response */}
          {(pattBusy || pattReply) && (
            <div className="rounded-[18px] bg-white shadow-sm p-4">
              <div className="flex gap-2.5 items-start">
                <div className="w-8 h-8 rounded-[10px] bg-[#E8F8F2] flex items-center justify-center flex-shrink-0 overflow-hidden">
                  <PetSVG width={26} height={28} petId={petId} stage={petStage} />
                </div>
                <div>
                  <p className="text-[9px] font-extrabold text-teal-500 tracking-widest uppercase mb-1">{petName.toUpperCase()} SAYS</p>
                  {pattBusy
                    ? <div className="flex gap-1">{[0,1,2].map((i) => <span key={i} className="w-1.5 h-1.5 rounded-full bg-gray-300 animate-bounce" style={{ animationDelay: `${i * 0.2}s` }} />)}</div>
                    : <p className="text-[13px] font-semibold text-gray-800 leading-relaxed">{pattReply}</p>
                  }
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
