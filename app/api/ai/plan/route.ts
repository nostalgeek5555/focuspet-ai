// app/api/ai/plan/route.ts
// Generates an AI weekly plan — returns JSON array of 5 day objects

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { complete, PET_SYSTEM_PROMPTS, buildContext } from "@/lib/ai";
import { apiError } from "@/lib/utils";
import { z } from "zod";

const planSchema = z.object({
  goal: z.string().min(1).max(200),
});

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) return apiError("Unauthorized", 401);

    const body = await req.json().catch(() => ({}));
    const parsed = planSchema.safeParse(body);
    if (!parsed.success) return apiError("Invalid goal: must be 1-200 characters", 400);

    const { goal } = parsed.data;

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

    const prompt = `${ctx}. Create a 5-day weekly plan optimized for the user's goal. Peak focus 8-10 AM, avoid Tue 3-5 PM. Return ONLY a valid JSON array of exactly 5 objects: [{"day":"Mon","sessions":2,"duration":25,"task":"Task name"}]. No markdown, no explanation.`;

    const raw = await complete(
      [{ role: "user", content: prompt }],
      "You are an AI coach. Return only valid JSON arrays with no markdown or extra text.",
      400
    );

    // Parse + validate
    try {
      const clean = raw.replace(/```json|```/gi, "").trim();
      const days  = JSON.parse(clean);
      if (!Array.isArray(days)) throw new Error("Not an array");
      return Response.json({ plan: days });
    } catch {
      return apiError("Failed to generate plan. Please try again.", 500);
    }
  } catch {
    return apiError("Failed to generate plan.", 500);
  }
}
