"use server";
// actions/pet.ts
// Server actions for pet care and updates

import { z } from "zod";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import type { CareAction } from "@/types";

// ─── Care action config ────────────────────────────────────────────────────────
const CARE_CONFIG: Record<CareAction, { stat: string; delta: number; cost: number }> = {
  feed:  { stat: "hunger",  delta: 15, cost: 0 },
  play:  { stat: "mood",    delta: 20, cost: 0 },
  sleep: { stat: "energy",  delta: 25, cost: 0 },
  bath:  { stat: "hygiene", delta: 20, cost: 0 },
};

const careSchema = z.object({
  action: z.enum(["feed", "play", "sleep", "bath"]),
});

export async function petCareAction(
  input: { action: CareAction }
): Promise<{ success: boolean; error?: string }> {
  const session = await auth();
  if (!session?.user?.id) return { success: false, error: "Unauthorized" };

  const parsed = careSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: "Invalid action" };

  const { action } = parsed.data;
  const config     = CARE_CONFIG[action];

  try {
    const pet = await db.pet.findUnique({
      where: { userId: session.user.id },
    });
    if (!pet) return { success: false, error: "Pet not found" };

    const currentVal = pet[config.stat as keyof typeof pet] as number;
    const newVal     = Math.min(100, currentVal + config.delta);

    await db.pet.update({
      where: { userId: session.user.id },
      data: {
        [config.stat]: newVal,
        lastCaredAt:   new Date(),
      },
    });

    revalidatePath("/home");
    return { success: true };
  } catch (err) {
    console.error("[petCareAction]", err);
    return { success: false, error: "Failed to care for pet" };
  }
}

// ─── Apply wellness decay (called periodically or on page load) ───────────────
export async function applyWellnessDecay(): Promise<void> {
  const session = await auth();
  if (!session?.user?.id) return;

  const pet = await db.pet.findUnique({
    where: { userId: session.user.id },
  });
  if (!pet) return;

  const now       = new Date();
  const lastCared = pet.lastCaredAt;
  const hoursPassed = (now.getTime() - lastCared.getTime()) / (1000 * 60 * 60);

  // Decay 1 point per hour, max 24 points
  const decay = Math.min(24, Math.floor(hoursPassed));
  if (decay === 0) return;

  await db.pet.update({
    where: { userId: session.user.id },
    data: {
      hunger:  Math.max(0, pet.hunger  - decay),
      mood:    Math.max(0, pet.mood    - decay),
      energy:  Math.max(0, pet.energy  - decay),
      hygiene: Math.max(0, pet.hygiene - Math.floor(decay * 0.5)),
      lastCaredAt: now,
    },
  });
}
