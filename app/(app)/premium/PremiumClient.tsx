"use client";
// app/(app)/premium/PremiumClient.tsx
// Mock premium activation (Stripe disabled by default)
// When STRIPE_ENABLED=true, replace handleActivate with createCheckoutSession call

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useUIStore } from "@/store";
import Button from "@/components/ui/Button";

const FEATURES = [
  "✅ AI Focus Coach — personalised weekly plans",
  "✅ All 4 pets unlocked (Sakura, Ember, Bamboo)",
  "✅ Weekly Insights & Smart Planner",
  "✅ Evolution ceremonies & exclusive cosmetics",
  "✅ 2× coin bonuses on streak days",
  "✅ Priority AI responses",
];

const PLANS = [
  {
    id:      "annual",
    label:   "Annual Plan",
    price:   "Rp 249K",
    period:  "/year",
    sub:     "≈ Rp 20.7K/mo · Save 40%",
    badge:   "⭐ BEST VALUE",
    savings: true,
  },
  {
    id:     "monthly",
    label:  "Monthly Plan",
    price:  "Rp 35K",
    period: "/month",
    sub:    "Cancel anytime after trial",
    badge:  null,
    savings: false,
  },
] as const;

export default function PremiumClient() {
  const router      = useRouter();
  const showToast   = useUIStore((s) => s.showToast);
  const [plan, setPlan] = useState<"annual" | "monthly">("annual");
  const [isPending, startTransition] = useTransition();

  function handleActivate() {
    startTransition(async () => {
      // ── MOCK activation ────────────────────────────────────────────────────
      // TODO: When STRIPE_ENABLED=true, call:
      //   const { url } = await createCheckoutSession(plan)
      //   window.location.href = url
      // ──────────────────────────────────────────────────────────────────────

      // Simulate success for demo
      await new Promise((r) => setTimeout(r, 1200));
      showToast("👑 Premium activated! All features unlocked 🎉", "success", "#5B21B6");
      router.push("/home");
    });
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
        <h1 className="text-[17px] font-extrabold text-gray-900">FocusPet Premium</h1>
      </div>

      <div className="flex-1 overflow-y-auto px-5 pb-5 space-y-4">
        {/* Hero */}
        <div
          className="rounded-[22px] px-5 py-6 text-center"
          style={{ background: "linear-gradient(135deg,#1a0533,#3B0764,#5B21B6)" }}
        >
          <div className="text-[52px] mb-2">👑</div>
          <h2 className="text-[22px] font-extrabold text-white mb-2">Unlock everything</h2>
          <p className="text-[13px] text-white/65 leading-relaxed">
            AI Coach, all 4 pets, weekly insights, evolution ceremonies — and a 7-day free trial.
          </p>
          <div className="mt-4 text-left space-y-1.5">
            {FEATURES.map((f) => (
              <p key={f} className="text-[12px] text-white/75 font-semibold">{f}</p>
            ))}
          </div>
        </div>

        {/* Plan selector */}
        <div className="space-y-2">
          {PLANS.map((p) => (
            <button
              key={p.id}
              onClick={() => setPlan(p.id)}
              className={`w-full text-left rounded-[18px] px-4 py-4 border-2 transition-all relative ${
                plan === p.id
                  ? "bg-[#F0E8FF] border-purple-600"
                  : "bg-white border-gray-200"
              }`}
            >
              {p.badge && (
                <span className="absolute -top-2.5 right-3 bg-purple-700 text-white text-[10px] font-extrabold px-2.5 py-0.5 rounded-full">
                  {p.badge}
                </span>
              )}
              <div className="flex justify-between items-start">
                <div>
                  <p className={`text-[14px] font-extrabold ${plan === p.id ? "text-purple-700" : "text-gray-900"}`}>
                    {p.label}
                  </p>
                  <p className={`text-[11px] mt-0.5 ${plan === p.id ? "text-purple-500" : "text-gray-400"}`}>
                    {p.sub}
                  </p>
                </div>
                <div className="text-right">
                  <span className={`text-[22px] font-extrabold ${plan === p.id ? "text-purple-900" : "text-gray-900"}`}>
                    {p.price}
                  </span>
                  <span className={`text-[11px] ${plan === p.id ? "text-purple-400" : "text-gray-400"}`}>
                    {p.period}
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>

        {/* CTA */}
        <Button
          onClick={handleActivate}
          loading={isPending}
          className="bg-gradient-to-r from-purple-700 to-purple-500 border-0"
        >
          Start 7-Day Free Trial →
        </Button>

        <p className="text-[11px] text-gray-300 text-center leading-relaxed">
          No charge for 7 days. Cancel anytime. Works globally 🌍
        </p>

        {/* Stripe badge (shown when enabled) */}
        <p className="text-[11px] text-gray-200 text-center">
          {process.env.NEXT_PUBLIC_STRIPE_ENABLED === "true"
            ? "🔒 Secured by Stripe"
            : "💳 Payment integration coming soon"}
        </p>
      </div>
    </div>
  );
}
