"use server";
// actions/session.ts
// Server actions for focus sessions — save, calculate rewards, update economy

import { z } from "zod";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import {
  calculateRewards,
  isToday,
  isYesterday,
  levelFromXP,
  getStageFromLevel,
} from "@/lib/utils";
import { PET_PROFILES } from "@/types";

// ─── Input schema ─────────────────────────────────────────────────────────────
const completeSessionSchema = z.object({
  durationMin: z.number().int().min(1).max(180),
  mode:        z.enum(["POMODORO", "CUSTOM", "FLOW"]).default("POMODORO"),
  category:    z.enum(["study", "work", "creative", "reading"]).default("study"),
  task:        z.string().max(200).optional(),
});

type CompleteSessionInput = z.infer<typeof completeSessionSchema>;

interface CompleteSessionResult {
  success:   boolean;
  error?:    string;
  xp?:       number;
  coins?:    number;
  moodBoost?: number;
  levelUp?:  boolean;
  newLevel?: number;
}

// ─── Complete a focus session ─────────────────────────────────────────────────
export async function completeSessionAction(
  input: CompleteSessionInput
): Promise<CompleteSessionResult> {
  const session = await auth();
  if (!session?.user?.id) return { success: false, error: "Unauthorized" };
  const userId = session.user.id;

  const parsed = completeSessionSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: "Invalid input" };

  const { durationMin, mode, category, task } = parsed.data;

  try {
    // Get current economy + pet
    const [economy, pet, dailyGoal] = await Promise.all([
      db.economy.findUnique({ where: { userId } }),
      db.pet.findUnique({ where: { userId } }),
      db.dailyGoal.findUnique({ where: { userId } }),
    ]);

    if (!economy) return { success: false, error: "Economy not found" };

    // Get pet personality multipliers
    const petProfile = PET_PROFILES.find((p) => p.id === (pet?.petId ?? 1));
    const xpMult     = petProfile?.xpMult   ?? 1.0;
    const coinMult   = petProfile?.coinMult  ?? 1.0;

    // Calculate rewards
    const rewards = calculateRewards(durationMin, coinMult, xpMult);

    // Calculate new XP + level
    const currentTotalXP  = economy.xp + rewards.xp;
    const { level: newLevel, xp: newXP, xpToNext: newXPToNext } = levelFromXP(
      currentTotalXP
    );
    const levelUp = newLevel > economy.level;

    // Calculate streak
    let newStreak        = economy.streak;
    let newLongestStreak = economy.longestStreak;
    const lastDate       = economy.lastSessionAt;

    if (!lastDate || isYesterday(lastDate)) {
      newStreak = economy.streak + 1;
    } else if (!isToday(lastDate)) {
      newStreak = 1; // Reset streak if not yesterday or today
    }
    // (if already today, keep streak same)
    newLongestStreak = Math.max(newLongestStreak, newStreak);

    // Stage update
    const newStage = getStageFromLevel(newLevel);

    // Save everything in transaction
    await db.$transaction(async (tx) => {
      // Save session
      await tx.focusSession.create({
        data: {
          userId,
          durationMin,
          mode,
          category,
          task:       task ?? null,
          completed:  true,
          xpEarned:   rewards.xp,
          coinsEarned: rewards.coins,
          completedAt: new Date(),
        },
      });

      // Update economy
      await tx.economy.update({
        where: { userId },
        data: {
          coins:         economy.coins + rewards.coins,
          xp:            newXP,
          level:         newLevel,
          xpToNext:      newXPToNext,
          streak:        newStreak,
          longestStreak: newLongestStreak,
          lastSessionAt: new Date(),
          totalSessions: { increment: 1 },
          totalFocusMin: { increment: durationMin },
        },
      });

      // Update pet mood + stage
      if (pet) {
        await tx.pet.update({
          where: { userId },
          data: {
            mood:  Math.min(100, pet.mood + rewards.moodBoost),
            stage: newStage,
          },
        });
      }

      // Update daily goal
      if (dailyGoal) {
        const isNewDay = !isToday(dailyGoal.goalDate);
        await tx.dailyGoal.update({
          where: { userId },
          data: {
            completedToday: isNewDay ? 1 : { increment: 1 },
            goalDate:        isNewDay ? new Date() : dailyGoal.goalDate,
          },
        });
      }
    });

    revalidatePath("/home");
    revalidatePath("/insights");

    return {
      success:   true,
      xp:        rewards.xp,
      coins:     rewards.coins,
      moodBoost: rewards.moodBoost,
      levelUp,
      newLevel,
    };
  } catch (err) {
    console.error("[completeSessionAction]", err);
    return { success: false, error: "Failed to save session" };
  }
}
