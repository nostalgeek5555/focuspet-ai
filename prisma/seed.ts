// prisma/seed.ts
// Run: npm run db:seed

import { PrismaClient, Stage, SubscriptionPlan, SubscriptionStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding database...");

  // Demo user
  const hashedPassword = await bcrypt.hash("demo123456", 12);

  const user = await prisma.user.upsert({
    where: { email: "demo@focuspet.app" },
    update: {},
    create: {
      email: "demo@focuspet.app",
      name: "Naufal",
      password: hashedPassword,
      pet: {
        create: {
          petId: 1,
          name: "Minty",
          stage: Stage.SPROUT,
          hunger: 78,
          mood: 92,
          energy: 65,
          hygiene: 88,
        },
      },
      economy: {
        create: {
          coins: 1240,
          xp: 340,
          level: 8,
          xpToNext: 500,
          streak: 7,
          longestStreak: 9,
          totalSessions: 42,
          totalFocusMin: 1050,
        },
      },
      subscription: {
        create: {
          plan: SubscriptionPlan.FREE,
          status: SubscriptionStatus.ACTIVE,
        },
      },
      dailyGoal: {
        create: {
          targetSessions: 3,
          completedToday: 1,
        },
      },
      setupProfile: {
        create: {
          goal: "creative",
          focusHours: "medium",
          bestTime: "morning",
          reminderTime: "09:00",
          completed: true,
        },
      },
    },
  });

  console.log(`✅ Demo user created: ${user.email}`);
  console.log(`   Password: demo123456`);
  console.log("🌱 Seeding complete.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
