// app/api/ai/insights/route.ts
// Returns a short AI insight after a focus session

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { complete, PET_SYSTEM_PROMPTS, buildContext } from "@/lib/ai";
import { apiError } from "@/lib/utils";
import { z } from "zod";

const insightSchema = z.object({
  durationMin: z.number().int().min(1).max(180),
  category: z.enum(["study", "work", "creative", "reading"]),
});

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) return apiError("Unauthorized", 401);

    const body = await req.json().catch(() => ({}));
    const parsed = insightSchema.safeParse(body);
    if (!parsed.success) return apiError("Invalid request: durationMin and category required", 400);

    const { durationMin, category } = parsed.data;

    // Get user context
    const [economy, pet] = await Promise.all([
      db.economy.findUnique({ where: { userId: session.user.id } }),
      db.pet.findUnique({ where: { userId: session.user.id } }),
    ]);

    const petId    = pet?.petId ?? 1;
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
