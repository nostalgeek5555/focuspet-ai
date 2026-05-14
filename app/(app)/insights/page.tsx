// app/(app)/insights/page.tsx
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import InsightsClient from "./InsightsClient";
import { getWeekStart } from "@/lib/utils";

export const metadata = { title: "Insights — FocusPet" };

export default async function InsightsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const userId    = session.user.id;
  const weekStart = getWeekStart();

  const [economy, weekSessions] = await Promise.all([
    db.economy.findUnique({ where: { userId } }),
    db.focusSession.findMany({
      where: {
        userId,
        completedAt: { gte: weekStart },
      },
      orderBy: { completedAt: "asc" },
      select:  { durationMin: true, completedAt: true, category: true },
    }),
  ]);

  // Build heatmap data: sessions per day of week (0=Mon..6=Sun)
  const heatmap = Array(7).fill(0) as number[];
  for (const s of weekSessions) {
    const day = (s.completedAt.getDay() + 6) % 7; // convert Sun=0 to Mon=0
    heatmap[day] = (heatmap[day] ?? 0) + 1;
  }

  return (
    <InsightsClient
      economy={economy}
      heatmap={heatmap}
      totalWeekMin={weekSessions.reduce((sum, s) => sum + s.durationMin, 0)}
      weekSessionCount={weekSessions.length}
    />
  );
}
