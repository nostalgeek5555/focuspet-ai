// app/page.tsx
// Landing page — if authenticated → redirect to /home, else show splash

import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function LandingPage() {
  const session = await auth();

  // Already logged in → go straight to app
  if (session?.user) {
    redirect("/home");
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-[#0a0c14] px-4">
      <div
        className="w-[375px] h-[740px] rounded-[46px] overflow-hidden relative flex flex-col items-center justify-center gap-7 px-8"
        style={{
          background: "linear-gradient(155deg,#052e1c 0%,#0F6E56 55%,#1D9E75 100%)",
          border: "2px solid #1e2133",
          boxShadow: "0 60px 120px rgba(0,0,0,.8)",
        }}
      >
        {/* Notch */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[124px] h-7 bg-[#0a0c14] rounded-b-[20px] z-10" />

        {/* Logo area */}
        <div className="text-center">
          <div className="text-[42px] font-black text-white tracking-tight mb-2">
            FocusPet
          </div>
          <p className="text-[14px] text-white/60 font-semibold">
            Your AI-powered focus companion
          </p>
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-col gap-3 w-full">
          <Link
            href="/register"
            className="w-full py-4 rounded-2xl bg-white text-teal-400 font-extrabold text-[16px] text-center hover:opacity-90 transition-opacity"
          >
            Get Started →
          </Link>
          <Link
            href="/login"
            className="w-full py-3 text-white/55 font-semibold text-[14px] text-center hover:text-white/80 transition-colors"
          >
            I have an account
          </Link>
        </div>
      </div>
    </main>
  );
}
