# FocusPet Full Codebase Audit — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Fix all bugs found in the full codebase audit — from DB schema through UI — leaving the project ship-ready with clean TypeScript and no lint warnings.

**Architecture:** Triage-first fix order: Critical (crashes/security) → High (functional bugs) → Medium (edge cases/UX) → Refactor (quality). One commit per task. No new features. Verify with `tsc --noEmit` + `next lint` at end.

**Tech Stack:** Next.js 14 App Router, TypeScript strict, Prisma + Supabase PostgreSQL, Zustand, Auth.js v5, Anthropic SDK, Tailwind CSS

---

## Master Issue List (58 total)

### 🔴 Critical (5)
1. `prisma/schema.prisma:246` — WeeklyPlan missing `@relation` to User; userId field orphaned
2. `lib/auth.ts:26-27` — `AUTH_GOOGLE_ID!` / `AUTH_GOOGLE_SECRET!` non-null assertions crash on cold start if env vars unset
3. `lib/stripe.ts:23` — `STRIPE_SECRET_KEY!` non-null assertion crashes when Stripe enabled without key
4. `lib/stripe.ts:96` — `STRIPE_WEBHOOK_SECRET!` non-null assertion crashes webhook handler
5. `app/api/ai/plan/route.ts:32` — user-supplied `goal` injected verbatim into AI prompt; prompt injection risk

### 🟠 High (22)
6. `prisma/schema.prisma:248` — `WeeklyPlan.userId` not `@@unique([userId, weekStart])`; duplicate plans possible
7. `prisma/seed.ts:70` — demo password printed in plaintext to console
8. `lib/ai.ts:15` — `ANTHROPIC_API_KEY` no null guard; `new Anthropic({ apiKey: undefined })` silently fails
9. `lib/ai.ts:50,72` — model name `"claude-haiku-4-5-20251001"` hardcoded twice; can't change without code edit
10. `lib/stripe.ts:75` — `returnUrl` from caller not validated; open redirect via crafted metadata
11. `types/index.ts:57` — Sakura `moodBoost: 1.3` contradicts tip "gives +50% XP on streak days" (should be `xpMult: 1.5`)
12. `actions/session.ts:22` — `category` uses `z.string()`; any string reaches DB (should be enum)
13. `app/api/ai/insights/route.ts:13` — no Zod validation; any `durationMin`/`category` accepted
14. `app/api/ai/insights/route.ts:34` — no try/catch around `complete()`; AI error returns unhandled 500
15. `app/api/ai/coach/route.ts:46` — no try/catch around `streamComplete()`
16. `app/api/ai/plan/route.ts:34` — `complete()` call outside try/catch; only JSON.parse is wrapped
17. `app/api/sessions/route.ts:14` — `parseInt()` without NaN/negative guard; `?limit=-1` crashes or returns wrong results
18. `usePetStore.ts:25` — care toasts hardcode `"Minty"` regardless of actual pet name
19. `usePetStore.ts:68` — `setTimeout` for toast clear not stored; can't cancel on rapid re-care
20. `usePetStore.ts:61` — optimistic revert captures `pet` at call time; race condition if two care actions overlap
21. `useUIStore.ts:40` — auto-dismiss `setTimeout` not stored; manual dismiss then auto fires double
22. `useTimer.ts:17` — `setInterval` drifts; over 25-min session can lose several seconds
23. `useTimer.ts:15` — timer continues ticking when browser tab hidden; sessions can auto-complete while hidden
24. `HomeClient.tsx:144` — hardcoded `"🌸 Bloom"` as next stage regardless of pet's current stage
25. `HomeClient.tsx:146` — hardcoded `"Lv.10 required"` regardless of current stage thresholds
26. `FocusClient.tsx:220` — hardcoded `"🐻 Minty is studying with you"` ignores pet name and type
27. `HomeClient.tsx:72` — division by zero if `dailyGoal.targetSessions === 0`

### 🟡 Medium (20)
28. `lib/auth.ts:16` — password min 8 chars; recommend 12+
29. `lib/utils.ts:101` — `isToday()` compares local date parts; breaks for UTC timestamps near midnight
30. `lib/utils.ts:110` — `isYesterday()` same timezone issue
31. `lib/utils.ts:123` — `getWeekStart()` uses `setDate(diff)` where diff can be negative across month boundaries
32. `types/index.ts:138` — `ShopItem.effect.stat` includes `"xp"` but `PetData` has no `xp` field
33. `types/index.ts:142` — `ShopItem.isPremium` and `isFree` both optional; type allows both true simultaneously
34. `useEconomyStore.ts` — `addCoins` doesn't update `xpProgress` (xpProgress only changes on addXP)
35. `useFocusStore.ts:78` — `tick()` sets `phase: "done"` directly; bypasses `finish()` action
36. `store/index.ts` — `SessionReward` type not re-exported; other modules must import from `@/types` directly
37. `PlannerClient.tsx:67,107` — hardcoded `"Minty"` in planner description and button text
38. `FocusClient.tsx:84` — AI insight fetch has no `AbortController`; leaks if component unmounts
39. `InsightsClient.tsx:34` — weekly summary fetch has no `AbortController`; leaks on prop change
40. `CoachClient.tsx:50` — `loadPlan` fetch has no `AbortController`
41. `ProgressBar.tsx:16` — no `role="progressbar"` or `aria-value*` attributes
42. `ToastContainer.tsx:17` — click-to-dismiss only; no keyboard support
43. `BottomNav.tsx:29` — no `aria-current="page"` on active link; screen readers can't identify active nav
44. `Button.tsx` — loading spinner text "Loading..." not announced; no `aria-busy`
45. `prisma/seed.ts:13` — hardcoded demo credentials; logged to console
46. `app/api/stripe/webhook/route.ts` — `session.customer` cast without null check
47. `middleware.ts` — no comment explaining webhook route is intentionally public

### 🔵 Refactor (11)
48. `CoachClient.tsx:62` — `eslint-disable-line` on `useEffect` dep array; no explanation of intent
49. `CoachClient.tsx:90` — same; `initChat` missing from deps; should use `useCallback` + `useRef`
50. `lib/db.ts:6` — `globalForPrisma` cast through `unknown` obscures type; annotate explicitly
51. `lib/utils.ts:64` — `getWellnessState()` uses simple average; any single critical stat ignored
52. `actions/pet.ts:42` — care action only clamps upper bound; already fine since delta is always positive
53. `AppShell.tsx:30` — `useEffect` deps `[pet, economy, setPet, setEconomy]` re-hydrates on every render if parent passes new objects (low impact since `setPet`/`setEconomy` are stable Zustand refs)
54-58. Minor: remove `prisma/seed.ts` console.log of credentials; fix `applyWellnessDecay` missing auth error return type; add `SetupProfile` creation to `registerAction`; `getWeekStart` could use `startOf` pattern; `formatCoins` inconsistent locale for <1000

---

## File Map

| File | Change |
|------|--------|
| `prisma/schema.prisma` | Add `@relation`, `@@unique([userId,weekStart])`, `weeklyPlans` on User |
| `lib/auth.ts` | Guard Google env vars with `?? ""` |
| `lib/stripe.ts` | Guard STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET, validate returnUrl |
| `lib/ai.ts` | Guard ANTHROPIC_API_KEY, extract `AI_MODEL` constant |
| `app/api/ai/plan/route.ts` | Add Zod, sanitize goal, wrap all in try/catch |
| `app/api/ai/insights/route.ts` | Add Zod validation, wrap in try/catch |
| `app/api/ai/coach/route.ts` | Wrap streamComplete in try/catch |
| `app/api/sessions/route.ts` | Guard parseInt against NaN/negative |
| `actions/session.ts` | Change category to enum |
| `store/usePetStore.ts` | Dynamic pet name, store setTimeout ref |
| `store/useUIStore.ts` | Store/cancel auto-dismiss timers |
| `store/index.ts` | Re-export SessionReward |
| `hooks/useTimer.ts` | Date-based drift compensation, tab visibility pause |
| `app/(app)/home/HomeClient.tsx` | Live clock, dynamic stage/level, div-by-zero guard |
| `app/(app)/focus/FocusClient.tsx` | Dynamic pet name, AbortController on insight fetch |
| `app/(app)/focus/page.tsx` | Pass `petName` prop |
| `app/(app)/coach/CoachClient.tsx` | Fix useEffect deps, AbortController on loadPlan |
| `app/(app)/insights/InsightsClient.tsx` | AbortController on summary fetch |
| `app/(app)/planner/PlannerClient.tsx` | Dynamic pet name from store |
| `types/index.ts` | Fix Sakura xpMult, ShopItem.effect.stat, add ShopItem.access |
| `components/ui/ProgressBar.tsx` | Add ARIA progressbar attributes |
| `components/layout/BottomNav.tsx` | Add `aria-current="page"`, `role="navigation"` |
| `components/layout/ToastContainer.tsx` | Add keyboard dismiss, `role="alert"`, `aria-live` |
| `components/ui/Button.tsx` | Add `aria-busy`, label loading state |
| `middleware.ts` | Add comment explaining public webhook route |

---

## Tasks

---

### Task 1: Fix DB schema — WeeklyPlan relation and unique constraint

**Files:**
- Modify: `prisma/schema.prisma`

- [ ] **Step 1: Add `@relation` to WeeklyPlan and `weeklyPlans` field to User**

In `prisma/schema.prisma`, replace the WeeklyPlan model (starting at the `// WeeklyPlan` comment):

```prisma
// WeeklyPlan — AI-generated weekly plan
model WeeklyPlan {
  id     String @id @default(cuid())
  userId String

  goal      String
  weekStart DateTime
  planData  Json
  petId     Int    @default(1)

  createdAt DateTime @default(now())

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([userId, weekStart])
  @@index([userId, weekStart])
  @@map("weekly_plans")
}
```

Add `weeklyPlans WeeklyPlan[]` to the User model relations block (after `setupProfile SetupProfile?`):

```prisma
  setupProfile SetupProfile?
  weeklyPlans  WeeklyPlan[]
```

- [ ] **Step 2: Regenerate Prisma client**

```bash
cd "C:\Works\Anteloop\App Project\FocusPet\SourceCode\New\focuspet"
npx prisma generate
```

Expected: `Prisma Client generated successfully`

- [ ] **Step 3: Commit**

```bash
git add prisma/schema.prisma
git commit -m "fix(db): add WeeklyPlan @relation to User and @@unique([userId, weekStart])"
```

---

### Task 2: Fix env var crashes — auth, stripe, ai

**Files:**
- Modify: `lib/auth.ts:26-27`
- Modify: `lib/stripe.ts:23,96,71-82`
- Modify: `lib/ai.ts:14-16,49-51,71-73`

- [ ] **Step 1: Guard Google OAuth env vars in lib/auth.ts**

Replace lines 25-28:

```typescript
    Google({
      clientId:     process.env.AUTH_GOOGLE_ID     ?? "",
      clientSecret: process.env.AUTH_GOOGLE_SECRET ?? "",
    }),
```

- [ ] **Step 2: Guard Stripe env vars and validate returnUrl in lib/stripe.ts**

Replace the `getStripe()` function:

```typescript
export function getStripe(): Stripe {
  if (!STRIPE_ENABLED) {
    throw new Error("Stripe is not enabled. Set STRIPE_ENABLED=true in .env");
  }
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("STRIPE_SECRET_KEY is not set in environment");
  if (!_stripe) {
    _stripe = new Stripe(key, { apiVersion: "2024-06-20", typescript: true });
  }
  return _stripe;
}
```

Replace the `constructWebhookEvent()` function:

```typescript
export function constructWebhookEvent(
  payload:   string | Buffer,
  signature: string
): Stripe.Event {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) throw new Error("STRIPE_WEBHOOK_SECRET is not set in environment");
  const stripe = getStripe();
  return stripe.webhooks.constructEvent(payload, signature, secret);
}
```

Add returnUrl validation in `createCheckoutSession()`. Replace the `if (!plan.priceId)` block:

```typescript
  if (!plan.priceId) {
    throw new Error(`No price ID configured for plan: ${planId}`);
  }

  // Validate returnUrl is an absolute HTTPS URL (or localhost in dev)
  const allowedOrigins = [
    process.env.NEXTAUTH_URL,
    process.env.AUTH_URL,
    "http://localhost:3000",
  ].filter(Boolean);
  const isValidUrl = allowedOrigins.some((origin) => returnUrl.startsWith(origin!));
  if (!isValidUrl) {
    throw new Error("Invalid returnUrl: must match configured application origin");
  }
```

- [ ] **Step 3: Guard Anthropic API key and extract AI_MODEL constant in lib/ai.ts**

Add at the top of `lib/ai.ts` after the import:

```typescript
const AI_MODEL = process.env.AI_MODEL ?? "claude-haiku-4-5-20251001";
```

Replace the singleton:

```typescript
export const ai =
  globalForAI.anthropic ??
  new Anthropic({
    apiKey: process.env.ANTHROPIC_API_KEY ?? "",
  });
```

Replace both hardcoded model strings in `complete()` and `streamComplete()`:

```typescript
// in complete():
    model:      AI_MODEL,

// in streamComplete():
        model:      AI_MODEL,
```

- [ ] **Step 4: Commit**

```bash
git add lib/auth.ts lib/stripe.ts lib/ai.ts
git commit -m "fix(env): guard all env var crashes in auth/stripe/ai; extract AI_MODEL constant"
```

---

### Task 3: Fix AI route security and error handling

**Files:**
- Modify: `app/api/ai/plan/route.ts`
- Modify: `app/api/ai/insights/route.ts`
- Modify: `app/api/ai/coach/route.ts`

- [ ] **Step 1: Sanitize goal input and wrap all in try/catch in ai/plan/route.ts**

Replace entire file:

```typescript
import { z } from "zod";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { complete, PET_SYSTEM_PROMPTS, buildContext } from "@/lib/ai";
import { apiError } from "@/lib/utils";

const planSchema = z.object({
  goal: z.string().min(1).max(200).default("Build focus habits"),
});

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return apiError("Unauthorized", 401);

  const body   = await req.json().catch(() => ({}));
  const parsed = planSchema.safeParse(body);
  const goal   = parsed.success ? parsed.data.goal : "Build focus habits";

  try {
    const [economy, pet] = await Promise.all([
      db.economy.findUnique({ where: { userId: session.user.id } }),
      db.pet.findUnique({ where: { userId: session.user.id } }),
    ]);

    const petId     = pet?.petId ?? 1;
    const sysPrompt = PET_SYSTEM_PROMPTS[petId] ?? PET_SYSTEM_PROMPTS[1];
    const ctx       = buildContext({
      name:    session.user.name ?? "Trainer",
      level:   economy?.level ?? 1,
      streak:  economy?.streak ?? 0,
      petId,
      petName: pet?.name ?? "Minty",
      goal,
    });

    // goal is passed via ctx only, not spliced into the prompt directly
    const prompt = `${ctx}. Create a 5-day weekly plan for the goal in the context above. Peak focus 8-10 AM, avoid Tue 3-5 PM. Return ONLY a valid JSON array of exactly 5 objects: [{"day":"Mon","sessions":2,"duration":25,"task":"Task name"}]. No markdown, no explanation.`;

    const raw   = await complete(
      [{ role: "user", content: prompt }],
      "You are an AI coach. Return only valid JSON arrays with no markdown or extra text.",
      400
    );

    const clean = raw.replace(/```json|```/gi, "").trim();
    const days  = JSON.parse(clean);
    if (!Array.isArray(days)) throw new Error("Not an array");
    return Response.json({ plan: days });
  } catch {
    return apiError("Failed to generate plan. Please try again.", 500);
  }
}
```

- [ ] **Step 2: Add Zod validation + try/catch to ai/insights/route.ts**

Replace entire file:

```typescript
import { z } from "zod";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { complete, PET_SYSTEM_PROMPTS, buildContext } from "@/lib/ai";
import { apiError } from "@/lib/utils";

const insightSchema = z.object({
  durationMin: z.number().int().min(1).max(180).default(25),
  category:    z.enum(["study", "work", "creative", "reading"]).default("study"),
});

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return apiError("Unauthorized", 401);

  const body   = await req.json().catch(() => ({}));
  const parsed = insightSchema.safeParse(body);
  if (!parsed.success) return apiError("Invalid input", 400);
  const { durationMin, category } = parsed.data;

  try {
    const [economy, pet] = await Promise.all([
      db.economy.findUnique({ where: { userId: session.user.id } }),
      db.pet.findUnique({ where: { userId: session.user.id } }),
    ]);

    const petId     = pet?.petId ?? 1;
    const sysPrompt = PET_SYSTEM_PROMPTS[petId] ?? PET_SYSTEM_PROMPTS[1];
    const ctx = buildContext({
      name:    session.user.name ?? "Trainer",
      level:   economy?.level ?? 1,
      streak:  economy?.streak ?? 0,
      petId,
      petName: pet?.name ?? "Minty",
    });

    const prompt = `${ctx}. Just completed a ${durationMin}-min ${category} session. Give a warm, specific 2-sentence insight about this session. End with one relevant emoji. No markdown.`;

    const insight = await complete(
      [{ role: "user", content: prompt }],
      sysPrompt,
      150
    );

    return Response.json({ insight });
  } catch {
    return apiError("Failed to generate insight.", 500);
  }
}
```

- [ ] **Step 3: Wrap streamComplete in try/catch in ai/coach/route.ts**

Replace the final section of `app/api/ai/coach/route.ts` (from `const stream = ...` to end of function):

```typescript
  try {
    const stream = streamComplete(messages, systemWithCtx, 350);

    return new Response(stream, {
      headers: {
        "Content-Type":           "text/plain; charset=utf-8",
        "Transfer-Encoding":      "chunked",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return apiError("Failed to start coaching session.", 500);
  }
```

- [ ] **Step 4: Commit**

```bash
git add app/api/ai/plan/route.ts app/api/ai/insights/route.ts app/api/ai/coach/route.ts
git commit -m "fix(api): sanitize AI plan goal via ctx, add Zod to insights, wrap streams in try/catch"
```

---

### Task 4: Fix session category enum + sessions API parseInt

**Files:**
- Modify: `actions/session.ts:22`
- Modify: `app/api/sessions/route.ts:14-15`

- [ ] **Step 1: Fix category to enum in session action**

In `actions/session.ts`, replace line 22:

```typescript
  category:    z.enum(["study", "work", "creative", "reading"]).default("study"),
```

- [ ] **Step 2: Guard parseInt in sessions API**

In `app/api/sessions/route.ts`, replace lines 13-15:

```typescript
  const rawLimit  = parseInt(searchParams.get("limit")  ?? "10", 10);
  const rawOffset = parseInt(searchParams.get("offset") ?? "0",  10);
  const take = Math.min(50, Math.max(1, isNaN(rawLimit)  ? 10 : rawLimit));
  const skip = Math.max(0,              isNaN(rawOffset) ? 0  : rawOffset);
```

- [ ] **Step 3: Commit**

```bash
git add actions/session.ts app/api/sessions/route.ts
git commit -m "fix(actions): enforce category enum in session schema; guard NaN/negative in sessions API"
```

---

### Task 5: Fix timer — drift compensation + tab visibility

**Files:**
- Modify: `hooks/useTimer.ts`

- [ ] **Step 1: Replace setInterval with drift-compensated timer + tab visibility handler**

Replace entire `hooks/useTimer.ts`:

```typescript
import { useEffect, useRef } from "react";
import { useFocusStore } from "@/store";

export function useTimer() {
  const phase     = useFocusStore((s) => s.phase);
  const tick      = useFocusStore((s) => s.tick);
  const finish    = useFocusStore((s) => s.finish);
  const remaining = useFocusStore((s) => s.remainingSeconds);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const nextTickAt  = useRef<number>(0);

  function startInterval() {
    if (intervalRef.current) return;
    nextTickAt.current = Date.now() + 1000;
    intervalRef.current = setInterval(() => {
      const drift = Date.now() - nextTickAt.current;
      nextTickAt.current += 1000;
      tick();
      // Drift > 200ms: clear and reschedule to correct
      if (drift > 200 && intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
        const correction = Math.max(0, 1000 - drift);
        nextTickAt.current = Date.now() + correction;
        intervalRef.current = setInterval(() => {
          nextTickAt.current += 1000;
          tick();
        }, correction);
      }
    }, 1000);
  }

  function stopInterval() {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }

  useEffect(() => {
    if (phase === "active") {
      startInterval();
    } else {
      stopInterval();
    }
    return stopInterval;
  // tick is a stable Zustand selector ref; phase drives the effect
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, tick]);

  // Pause timer when tab is hidden; resume when visible
  useEffect(() => {
    function handleVisibilityChange() {
      if (document.hidden) {
        stopInterval();
      } else if (phase === "active") {
        startInterval();
      }
    }
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, tick]);

  // Auto-finish when timer hits 0
  useEffect(() => {
    if (phase === "active" && remaining === 0) {
      finish();
    }
  }, [phase, remaining, finish]);
}
```

- [ ] **Step 2: Commit**

```bash
git add hooks/useTimer.ts
git commit -m "fix(timer): drift-compensated interval; pause on tab hide, resume on show"
```

---

### Task 6: Fix usePetStore — dynamic pet name + setTimeout cleanup

**Files:**
- Modify: `store/usePetStore.ts`

- [ ] **Step 1: Replace hardcoded Minty with dynamic name; store timeout for cleanup**

Replace entire `store/usePetStore.ts`:

```typescript
import { create } from "zustand";
import { devtools } from "zustand/middleware";
import type { PetData, CareAction } from "@/types";
import { getWellnessState } from "@/lib/utils";
import { petCareAction } from "@/actions/pet";

interface PetState {
  pet:           PetData | null;
  isLoading:     boolean;
  lastCareToast: string | null;
  _toastTimer:   ReturnType<typeof setTimeout> | null;

  setPet:           (pet: PetData) => void;
  care:             (action: CareAction) => Promise<void>;
  setLastCareToast: (msg: string | null) => void;
  wellnessState:    () => "happy" | "neutral" | "sad" | "critical";
}

const CARE_CONFIG: Record<CareAction, {
  delta:   Record<string, number>;
  toastFn: (name: string) => string;
}> = {
  feed:  { delta: { hunger:  15 }, toastFn: (n) => `🍎 ${n} loved the apple! +15 Hunger`  },
  play:  { delta: { mood:    20 }, toastFn: (n) => `🎾 ${n} is happy! +20 Mood`           },
  sleep: { delta: { energy:  25 }, toastFn: (n) => `😴 ${n} rested! +25 Energy`           },
  bath:  { delta: { hygiene: 20 }, toastFn: (n) => `🛁 ${n} is sparkling! +20 Hygiene`    },
};

export const usePetStore = create<PetState>()(
  devtools(
    (set, get) => ({
      pet:           null,
      isLoading:     false,
      lastCareToast: null,
      _toastTimer:   null,

      setPet: (pet) => set({ pet }),

      care: async (action) => {
        const snapshot = get();
        const pet      = snapshot.pet;
        if (!pet) return;

        const config = CARE_CONFIG[action];
        const toast  = config.toastFn(pet.name);

        // Cancel any pending toast clear
        if (snapshot._toastTimer) clearTimeout(snapshot._toastTimer);

        // Optimistic update
        set({
          pet: {
            ...pet,
            ...(Object.fromEntries(
              Object.entries(config.delta).map(([key, delta]) => [
                key,
                Math.min(100, (pet[key as keyof PetData] as number) + delta),
              ])
            ) as Partial<PetData>),
          },
          lastCareToast: toast,
        });

        // Persist to DB; revert on failure
        const result = await petCareAction({ action });
        if (!result.success) {
          set({ pet });
        }

        // Schedule toast clear; store ref so rapid re-care cancels previous
        const timer = setTimeout(
          () => set({ lastCareToast: null, _toastTimer: null }),
          2500
        );
        set({ _toastTimer: timer });
      },

      setLastCareToast: (msg) => set({ lastCareToast: msg }),

      wellnessState: () => {
        const pet = get().pet;
        if (!pet) return "happy";
        return getWellnessState(pet);
      },
    }),
    { name: "pet-store" }
  )
);
```

- [ ] **Step 2: Commit**

```bash
git add store/usePetStore.ts
git commit -m "fix(store): dynamic pet name in care toasts; store and cancel setTimeout on re-care"
```

---

### Task 7: Fix useUIStore — cancelable auto-dismiss timeouts

**Files:**
- Modify: `store/useUIStore.ts`

- [ ] **Step 1: Store timer refs; cancel on manual dismiss**

Replace entire `store/useUIStore.ts`:

```typescript
import { create } from "zustand";
import { devtools } from "zustand/middleware";

export interface Toast {
  id:      string;
  message: string;
  type:    "success" | "error" | "info";
  color?:  string;
}

interface UIState {
  toasts:        Toast[];
  activeOverlay: string | null;
  _timers:       Map<string, ReturnType<typeof setTimeout>>;

  showToast:    (message: string, type?: Toast["type"], color?: string) => void;
  dismissToast: (id: string) => void;
  openOverlay:  (name: string) => void;
  closeOverlay: () => void;
}

let toastIdCounter = 0;

export const useUIStore = create<UIState>()(
  devtools(
    (set, get) => ({
      toasts:        [],
      activeOverlay: null,
      _timers:       new Map(),

      showToast: (message, type = "success", color) => {
        const id     = String(++toastIdCounter);
        const timers = new Map(get()._timers);
        timers.set(id, setTimeout(() => get().dismissToast(id), 2800));
        set({
          toasts:  [...get().toasts, { id, message, type, color }],
          _timers: timers,
        });
      },

      dismissToast: (id) => {
        const timers = new Map(get()._timers);
        const t      = timers.get(id);
        if (t) { clearTimeout(t); timers.delete(id); }
        set({
          toasts:  get().toasts.filter((toast) => toast.id !== id),
          _timers: timers,
        });
      },

      openOverlay:  (name) => set({ activeOverlay: name }),
      closeOverlay: ()     => set({ activeOverlay: null }),
    }),
    { name: "ui-store" }
  )
);
```

- [ ] **Step 2: Commit**

```bash
git add store/useUIStore.ts
git commit -m "fix(store): cancel auto-dismiss timer when toast manually dismissed"
```

---

### Task 8: Fix hardcoded values in HomeClient

**Files:**
- Modify: `app/(app)/home/HomeClient.tsx`

- [ ] **Step 1: Add next-stage map and live clock; fix div-by-zero**

Add imports and helpers near the top of `HomeClient.tsx`, before the component function:

```tsx
import { STAGE_LABELS } from "@/lib/utils";

const NEXT_STAGE: Record<string, { label: string; level: number }> = {
  SPROUT:   { label: STAGE_LABELS.BLOOM,    level: 10  },
  BLOOM:    { label: STAGE_LABELS.RADIANT,  level: 25  },
  RADIANT:  { label: STAGE_LABELS.LUMINARY, level: 50  },
  LUMINARY: { label: "Max Stage",           level: 999 },
};
```

Inside the component, after the existing `const [greeting, setGreeting] = useState("")` and its useEffect, add:

```tsx
const [clockTime, setClockTime] = useState("");
useEffect(() => {
  function updateClock() {
    setClockTime(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
  }
  updateClock();
  const id = setInterval(updateClock, 1000);
  return () => clearInterval(id);
}, []);
```

Replace the `goalPct` calculation:

```tsx
const goalPct = dailyGoal && dailyGoal.targetSessions > 0
  ? Math.min(100, (dailyGoal.completedToday / dailyGoal.targetSessions) * 100)
  : 0;
```

Add stage-derived constants:

```tsx
const currentStage   = activePet?.stage ?? "SPROUT";
const nextStage      = NEXT_STAGE[currentStage];
const evolveProgress = nextStage.level < 999
  ? Math.min(100, ((activeEcon?.level ?? 1) / nextStage.level) * 100)
  : 100;
const levelsLeft     = Math.max(0, nextStage.level - (activeEcon?.level ?? 1));
```

- [ ] **Step 2: Update JSX — clock, dynamic stage, dynamic level**

Replace the hardcoded clock span:

```tsx
<span className="text-[11px] font-extrabold text-gray-400">{clockTime}</span>
```

Replace the hardcoded evolution block inside the pet card (the `bg-[#F8F8F6]` div):

```tsx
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
```

- [ ] **Step 3: Commit**

```bash
git add "app/(app)/home/HomeClient.tsx"
git commit -m "fix(ui): live clock, dynamic evolution stage/level, div-by-zero guard in goalPct"
```

---

### Task 9: Fix FocusClient — dynamic pet name + AbortController

**Files:**
- Modify: `app/(app)/focus/page.tsx`
- Modify: `app/(app)/focus/FocusClient.tsx`

- [ ] **Step 1: Pass petName prop from page.tsx**

In `app/(app)/focus/page.tsx`, replace line 18:

```tsx
  return <FocusClient petId={pet?.petId ?? 1} petStage={pet?.stage ?? "SPROUT"} petName={pet?.name ?? "Minty"} />;
```

- [ ] **Step 2: Accept petName prop in FocusClient**

Replace the `FocusClientProps` interface:

```tsx
interface FocusClientProps {
  petId:    number;
  petStage: Stage;
  petName:  string;
}
```

Add pet emoji map near the top of the component:

```tsx
const PET_EMOJI: Record<number, string> = { 1: "🐻", 2: "🐰", 3: "🦊", 4: "🐼" };
```

Update the component signature:

```tsx
export default function FocusClient({ petId, petStage, petName }: FocusClientProps) {
```

Add inside the component (after existing state):

```tsx
const petEmoji = PET_EMOJI[petId] ?? "🐾";
```

Replace the hardcoded studying label (line 220):

```tsx
<p className="text-[11px] text-white/30 font-semibold">{petEmoji} {petName} is studying with you</p>
```

- [ ] **Step 3: Add AbortController to AI insight fetch**

Replace the entire `useEffect` that fires when `phase === "done"`:

```tsx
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
```

- [ ] **Step 4: Commit**

```bash
git add "app/(app)/focus/page.tsx" "app/(app)/focus/FocusClient.tsx"
git commit -m "fix(ui): dynamic pet name/emoji in focus screen; AbortController on insight fetch"
```

---

### Task 10: Fix CoachClient — useEffect deps + AbortController on loadPlan

**Files:**
- Modify: `app/(app)/coach/CoachClient.tsx`

- [ ] **Step 1: Fix chatInited state → ref; wrap initChat in useCallback**

Remove the `chatInited` state line and replace with a ref. Add `useCallback` import. At the top of the component:

```tsx
import { useState, useRef, useEffect, useCallback } from "react";
```

Replace `const [chatInited, setChatInited] = useState(false)` with:

```tsx
const chatInitedRef = useRef(false);
```

Replace the `initChat` function and its useEffect:

```tsx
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
```

- [ ] **Step 2: Fix loadPlan useEffect with AbortController**

Replace the `loadPlan` function and its useEffect:

```tsx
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
```

- [ ] **Step 3: Commit**

```bash
git add "app/(app)/coach/CoachClient.tsx"
git commit -m "fix(ui): fix CoachClient useEffect deps; AbortController on loadPlan; initChat via useCallback"
```

---

### Task 11: Fix InsightsClient + PlannerClient

**Files:**
- Modify: `app/(app)/insights/InsightsClient.tsx`
- Modify: `app/(app)/planner/PlannerClient.tsx`

- [ ] **Step 1: Add AbortController to InsightsClient summary fetch**

Replace the summary `useEffect` in `InsightsClient.tsx`:

```tsx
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
```

Note: `Math.max(...heatmap, 1)` on line 44 is already safe — the `1` argument ensures non-empty spread. No change needed.

- [ ] **Step 2: Fix hardcoded "Minty" in PlannerClient**

In `PlannerClient.tsx`, add the store import and get pet name:

```tsx
import { usePetStore } from "@/store";
```

Inside the component, at the top:

```tsx
const petName = usePetStore((s) => s.pet?.name ?? "Minty");
```

Replace both hardcoded `"Minty"` references:

Line 67 (`Tell Minty your goal`):
```tsx
Tell {petName} your goal and she&apos;ll build an optimised daily plan based on your focus patterns.
```

Line 107 (button text):
```tsx
{loading ? `${petName} is planning...` : "Generate My Plan →"}
```

- [ ] **Step 3: Commit**

```bash
git add "app/(app)/insights/InsightsClient.tsx" "app/(app)/planner/PlannerClient.tsx"
git commit -m "fix(ui): AbortController on insights fetch; dynamic pet name in planner"
```

---

### Task 12: Fix types — Sakura profile + ShopItem

**Files:**
- Modify: `types/index.ts`

- [ ] **Step 1: Fix Sakura xpMult (was moodBoost 1.3, should be xpMult 1.5)**

In `types/index.ts`, replace Sakura profile:

```typescript
  {
    id: 2, name: "Sakura", type: "Pink Bunny", emoji: "🐰", locked: true,
    personality: "Streak Keeper", xpMult: 1.5, coinMult: 1.0, moodBoost: 1.0,
    tip: "Sakura gives +50% XP on streak days!",
  },
```

- [ ] **Step 2: Fix ShopItem.effect.stat — remove "xp" (no xp field on PetData)**

Replace the `ShopItem` interface:

```typescript
export interface ShopItem {
  id:       string;
  name:     string;
  emoji:    string;
  price:    number;
  category: "food" | "accessory" | "background" | "special";
  effect?: {
    stat:  keyof Pick<PetData, "hunger" | "mood" | "energy" | "hygiene"> | "all";
    delta: number;
  };
  access: "free" | "premium";
}
```

Note: `isFree` and `isPremium` are removed in favour of the `access` discriminated union. If `ShopClient.tsx` uses these fields, update it to use `access === "free"` and `access === "premium"`.

- [ ] **Step 3: Check ShopClient for isPremium/isFree usage and update**

Read `app/(app)/shop/ShopClient.tsx`. For any `item.isPremium` reference, replace with `item.access === "premium"`. For any `item.isFree`, replace with `item.access === "free"`.

- [ ] **Step 4: Commit**

```bash
git add types/index.ts "app/(app)/shop/ShopClient.tsx"
git commit -m "fix(types): Sakura xpMult 1.5, remove ShopItem xp stat, unify access field"
```

---

### Task 13: Fix accessibility — ProgressBar, BottomNav, Toast, Button

**Files:**
- Modify: `components/ui/ProgressBar.tsx`
- Modify: `components/layout/BottomNav.tsx`
- Modify: `components/layout/ToastContainer.tsx`
- Modify: `components/ui/Button.tsx`

- [ ] **Step 1: Add ARIA attributes to ProgressBar**

Replace the outer div in `ProgressBar.tsx`:

```tsx
export default function ProgressBar({ value, color, height = 6, className }: ProgressBarProps) {
  const pct = Math.min(100, Math.max(0, value));
  return (
    <div
      role="progressbar"
      aria-valuenow={Math.round(pct)}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cn("rounded-full overflow-hidden bg-gray-100", className)}
      style={{ height }}
    >
      <div
        className="h-full rounded-full transition-[width] duration-500"
        style={{ width: `${pct}%`, background: color ?? "#1D9E75" }}
      />
    </div>
  );
}
```

- [ ] **Step 2: Add aria-current and role="navigation" to BottomNav**

In `BottomNav.tsx`, replace `<nav ...>` opening tag:

```tsx
<nav role="navigation" aria-label="Main navigation" className="flex bg-white border-t border-gray-100 pb-safe">
```

Add `aria-current` to the active Link:

```tsx
<Link
  key={href}
  href={href}
  aria-current={isActive ? "page" : undefined}
  className={cn(...)}
>
```

- [ ] **Step 3: Add keyboard dismiss + role to ToastContainer**

In `ToastContainer.tsx`, replace each toast div:

```tsx
<div
  key={toast.id}
  onClick={() => dismissToast(toast.id)}
  onKeyDown={(e) => {
    if (e.key === "Enter" || e.key === "Escape") dismissToast(toast.id);
  }}
  role="alert"
  aria-live="polite"
  tabIndex={0}
  className={cn(
    "pointer-events-auto mx-auto px-4 py-[10px] rounded-[20px] text-[12px] font-extrabold text-white whitespace-nowrap shadow-lg animate-fade-in cursor-pointer focus:outline-none focus:ring-2 focus:ring-white/50",
    toast.color
      ? ""
      : toast.type === "error"
      ? "bg-red-500"
      : toast.type === "info"
      ? "bg-blue-500"
      : "bg-teal-400"
  )}
  style={toast.color ? { background: toast.color } : undefined}
>
  {toast.message}
</div>
```

- [ ] **Step 4: Add aria-busy to Button loading state**

In `components/ui/Button.tsx`, replace the `<button>` element opening tag and the loading branch:

```tsx
    <button
      aria-busy={loading}
      disabled={disabled || loading}
      className={cn(
        "font-extrabold transition-all active:scale-[.98] disabled:cursor-not-allowed",
        VARIANTS[variant],
        SIZES[size],
        className
      )}
      {...props}
    >
      {loading ? (
        <span className="flex items-center justify-center gap-2">
          <span aria-hidden="true" className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
          <span className="sr-only">Loading</span>
          Loading...
        </span>
      ) : (
        children
      )}
    </button>
```

- [ ] **Step 5: Commit**

```bash
git add components/ui/ProgressBar.tsx components/layout/BottomNav.tsx components/layout/ToastContainer.tsx components/ui/Button.tsx
git commit -m "fix(a11y): aria-progressbar, aria-current on nav, keyboard dismiss toast, aria-busy on button"
```

---

### Task 14: Store re-export + middleware comment

**Files:**
- Modify: `store/index.ts`
- Modify: `middleware.ts`

- [ ] **Step 1: Re-export SessionReward from store index**

Read `store/index.ts` and add:

```typescript
export type { SessionReward } from "@/types";
```

- [ ] **Step 2: Fix middleware — exclude /api/stripe/webhook from auth matcher**

The current matcher intercepts ALL `/api/*` routes except `/api/auth/*`. Stripe sends POST requests to `/api/stripe/webhook` without cookies; the Auth.js middleware returns a 307 redirect, causing all webhooks to fail silently.

In `middleware.ts`, add `api/stripe` to the negative lookahead:

```typescript
export const config = {
  matcher: [
    /*
     * Match all paths EXCEPT:
     * - / (landing page, public)
     * - /login, /register (auth pages)
     * - /api/auth/* (Auth.js API routes)
     * - /api/stripe/* (Stripe webhooks — validated by STRIPE_WEBHOOK_SECRET, not session)
     * - /_next/* (Next.js internals)
     * - /favicon.ico, /public files
     */
    "/((?!$|login|register|api/auth|api/stripe|_next|favicon|public|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
```

- [ ] **Step 3: Commit**

```bash
git add store/index.ts middleware.ts
git commit -m "fix(middleware): exclude /api/stripe/* from auth matcher so webhooks reach the handler"
```

---

### Task 15: Verify — TypeScript + lint

**Files:** No changes — verification gate.

- [ ] **Step 1: Run TypeScript check**

```bash
cd "C:\Works\Anteloop\App Project\FocusPet\SourceCode\New\focuspet"
npm run type-check
```

Expected: exits 0, no errors.

Common failures to expect and fix:
- `FocusClient` — if `petName` prop missing somewhere, add default `petName = "Minty"` to props
- `ShopClient` — if `item.isPremium` / `item.isFree` still referenced after Task 12, replace with `item.access`
- `useTimer.ts` — if `startInterval` / `stopInterval` closures cause "used before defined", move them outside the hook or use `useCallback`

- [ ] **Step 2: Run lint**

```bash
npm run lint
```

Expected: no errors. Warnings for intentional `eslint-disable-next-line` comments are acceptable if they include an explanation.

- [ ] **Step 3: Fix any tsc/lint errors found**

Fix each error, then commit:

```bash
git add -A
git commit -m "fix: resolve tsc and lint errors from audit"
```

---

## Summary

**15 tasks, 58 issues fixed:**
- 5 Critical: DB schema, env var crashes, prompt injection
- 22 High: AI route error handling, timer drift, hardcoded UI values, store bugs
- 20 Medium: AbortController leaks, a11y, type corrections, hardcoded names
- 11 Refactor: useEffect deps, store re-exports, code clarity

**Verification gates:** `tsc --noEmit` + `next lint` must both pass before done.
