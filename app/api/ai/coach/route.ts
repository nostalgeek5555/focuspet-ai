// app/api/ai/coach/route.ts
// Streaming AI coach chat — pet personality-aware

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { streamComplete, PET_SYSTEM_PROMPTS, buildContext } from "@/lib/ai";
import { apiError } from "@/lib/utils";
import { z } from "zod";

const bodySchema = z.object({
  messages: z.array(z.object({
    role:    z.enum(["user", "assistant"]),
    content: z.string().max(2000),
  })).min(1).max(20),
});

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) return apiError("Unauthorized", 401);

    const body   = await req.json().catch(() => null);
    const parsed = bodySchema.safeParse(body);
    if (!parsed.success) return apiError("Invalid request", 400);

    const { messages } = parsed.data;

    // Get user context for personalisation
    const [economy, pet] = await Promise.all([
      db.economy.findUnique({ where: { userId: session.user.id } }),
      db.pet.findUnique({ where: { userId: session.user.id } }),
    ]);

    const petId      = pet?.petId ?? 1;
    const sysPrompt  = PET_SYSTEM_PROMPTS[petId] ?? PET_SYSTEM_PROMPTS[1];
    const ctx        = buildContext({
      name:     session.user.name ?? "Trainer",
      level:    economy?.level    ?? 1,
      streak:   economy?.streak   ?? 0,
      petId,
      petName:  pet?.name ?? "Minty",
      sessions: economy?.totalSessions,
    });

    const systemWithCtx = `${sysPrompt}\n\nUser context: ${ctx}. Peak focus: 8-10 AM. Keep responses concise and in character.`;

    const stream = streamComplete(messages, systemWithCtx, 350);

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Transfer-Encoding": "chunked",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return apiError("Failed to start coaching session.", 500);
  }
}
