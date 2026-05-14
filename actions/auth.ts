"use server";
// actions/auth.ts
// Server actions for authentication

import bcrypt from "bcryptjs";
import { z } from "zod";
import { db } from "@/lib/db";

// ─── Register ─────────────────────────────────────────────────────────────────
const registerSchema = z.object({
  name:     z.string().min(1).max(50),
  email:    z.string().email(),
  password: z.string().min(8).max(72),
});

type RegisterInput = z.infer<typeof registerSchema>;

export async function registerAction(
  input: RegisterInput
): Promise<{ success: boolean; error?: string }> {
  // Validate
  const parsed = registerSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "Invalid input. Please check your details." };
  }

  const { name, email, password } = parsed.data;

  try {
    // Check if email already exists
    const existing = await db.user.findUnique({ where: { email } });
    if (existing) {
      return { success: false, error: "An account with this email already exists." };
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user + all default resources in one transaction
    await db.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          name,
          email,
          password: hashedPassword,
        },
      });

      // Create default pet (Minty)
      await tx.pet.create({
        data: {
          userId: user.id,
          petId:  1,
          name:   "Minty",
        },
      });

      // Create economy record
      await tx.economy.create({
        data: { userId: user.id },
      });

      // Create free subscription
      await tx.subscription.create({
        data: { userId: user.id },
      });

      // Create daily goal
      await tx.dailyGoal.create({
        data: { userId: user.id },
      });
    });

    return { success: true };
  } catch (err) {
    console.error("[registerAction]", err);
    return { success: false, error: "Something went wrong. Please try again." };
  }
}
