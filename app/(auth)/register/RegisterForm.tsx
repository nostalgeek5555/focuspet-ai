"use client";
// app/(auth)/register/RegisterForm.tsx

import { useState, useTransition } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { registerAction } from "@/actions/auth";

export default function RegisterForm() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const fd       = new FormData(e.currentTarget);
    const name     = fd.get("name")     as string;
    const email    = fd.get("email")    as string;
    const password = fd.get("password") as string;

    startTransition(async () => {
      // 1. Create user in DB via server action
      const result = await registerAction({ name, email, password });
      if (!result.success) {
        setError(result.error ?? "Something went wrong.");
        return;
      }

      // 2. Auto sign in
      const res = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (res?.error) {
        setError("Account created but sign-in failed. Please log in manually.");
        router.push("/login");
      } else {
        router.push("/home");
        router.refresh();
      }
    });
  }

  async function handleGoogle() {
    startTransition(async () => {
      await signIn("google", { callbackUrl: "/home" });
    });
  }

  return (
    <div className="flex flex-col flex-1 px-6 pt-14 pb-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-[26px] font-black text-gray-900">Create your account 🐻</h1>
        <p className="text-[14px] text-gray-400 mt-1 font-medium">
          Start your focus journey with Minty for free
        </p>
      </div>

      {/* Google */}
      <button
        onClick={handleGoogle}
        disabled={isPending}
        className="w-full flex items-center justify-center gap-3 py-[13px] rounded-2xl border-2 border-gray-200 bg-white font-bold text-[14px] text-gray-700 mb-5 hover:border-gray-300 transition-colors disabled:opacity-50"
      >
        <svg width="18" height="18" viewBox="0 0 48 48" fill="none">
          <path d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.7 1.1 7.8 2.9l5.7-5.7C34.2 6.6 29.4 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.7-.4-3.9z" fill="#FFC107"/>
          <path d="M6.3 14.7l6.6 4.8C14.6 16.1 19 13 24 13c3 0 5.7 1.1 7.8 2.9l5.7-5.7C34.2 7.1 29.4 4.5 24 4.5 16.3 4.5 9.7 8.7 6.3 14.7z" fill="#FF3D00"/>
          <path d="M24 44c5.2 0 9.9-2 13.4-5.1l-6.2-5.2C29.3 35.4 26.8 36 24 36c-5.2 0-9.6-3.3-11.2-7.9l-6.5 5C9.5 39.9 16.2 44 24 44z" fill="#4CAF50"/>
          <path d="M43.6 20.1H42V20H24v8h11.3c-.8 2.3-2.3 4.2-4.2 5.6l6.2 5.2C37 38.6 44 33 44 24c0-1.3-.1-2.7-.4-3.9z" fill="#1976D2"/>
        </svg>
        Continue with Google
      </button>

      {/* Divider */}
      <div className="flex items-center gap-3 mb-5">
        <div className="flex-1 h-px bg-gray-200" />
        <span className="text-[12px] text-gray-400 font-semibold">or</span>
        <div className="flex-1 h-px bg-gray-200" />
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="flex flex-col gap-3">
        <div>
          <label className="text-[12px] font-bold text-gray-500 mb-1.5 block">
            Your name
          </label>
          <input
            name="name"
            type="text"
            required
            placeholder="Naufal"
            className="w-full px-4 py-[13px] rounded-2xl border-2 border-gray-200 text-[14px] font-semibold text-gray-800 placeholder:text-gray-300 focus:outline-none focus:border-teal-400 transition-colors"
          />
        </div>
        <div>
          <label className="text-[12px] font-bold text-gray-500 mb-1.5 block">
            Email
          </label>
          <input
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            className="w-full px-4 py-[13px] rounded-2xl border-2 border-gray-200 text-[14px] font-semibold text-gray-800 placeholder:text-gray-300 focus:outline-none focus:border-teal-400 transition-colors"
          />
        </div>
        <div>
          <label className="text-[12px] font-bold text-gray-500 mb-1.5 block">
            Password
          </label>
          <input
            name="password"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            placeholder="At least 8 characters"
            className="w-full px-4 py-[13px] rounded-2xl border-2 border-gray-200 text-[14px] font-semibold text-gray-800 placeholder:text-gray-300 focus:outline-none focus:border-teal-400 transition-colors"
          />
        </div>

        {error && (
          <div className="rounded-2xl bg-red-50 px-4 py-3 text-[13px] font-semibold text-red-700 animate-fade-in">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={isPending}
          className="w-full py-[15px] rounded-2xl bg-teal-400 text-white font-extrabold text-[15px] mt-1 hover:bg-teal-500 transition-colors disabled:opacity-50"
        >
          {isPending ? "Creating account..." : "Create Free Account"}
        </button>
      </form>

      <p className="text-[13px] text-gray-400 font-semibold text-center mt-6">
        Already have an account?{" "}
        <Link href="/login" className="text-teal-500 font-bold hover:underline">
          Sign in
        </Link>
      </p>

      <p className="text-[11px] text-gray-300 text-center mt-4 leading-relaxed">
        By creating an account, you agree to our Terms of Service and Privacy Policy.
      </p>
    </div>
  );
}
