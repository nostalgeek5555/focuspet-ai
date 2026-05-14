// app/(app)/home/page.tsx
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import HomeClient from "./HomeClient";

export const metadata = { title: "Home — FocusPet" };

export default async function HomePage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const userId = session.user.id;

  const [pet, economy, dailyGoal, recentSessions] = await Promise.all([
    db.pet.findUnique({ where: { userId } }),
    db.economy.findUnique({ where: { userId } }),
    db.dailyGoal.findUnique({ where: { userId } }),
    db.focusSession.findMany({
      where: { userId }, orderBy: { completedAt: "desc" }, take: 3,
      select: { id: true, durationMin: true, category: true, task: true, xpEarned: true, completedAt: true },
    }),
  ]);

  return (
    <HomeClient
      userName={session.user.name ?? "Trainer"}
      pet={pet} economy={economy} dailyGoal={dailyGoal} recentSessions={recentSessions}
    />
  );
}
