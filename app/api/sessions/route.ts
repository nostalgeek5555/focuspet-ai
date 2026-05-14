// app/api/sessions/route.ts
// GET  /api/sessions  — fetch paginated sessions for current user
// POST /api/sessions  — handled via server action (completeSessionAction)

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { apiError, apiSuccess } from "@/lib/utils";

export async function GET(req: Request) {
  const session = await auth();
  if (!session?.user?.id) return apiError("Unauthorized", 401);

  const { searchParams } = new URL(req.url);
  const rawLimit  = parseInt(searchParams.get("limit")  ?? "10", 10);
  const rawOffset = parseInt(searchParams.get("offset") ?? "0",  10);
  const take = Math.min(50, Math.max(1, isNaN(rawLimit)  ? 10 : rawLimit));
  const skip = Math.max(0,              isNaN(rawOffset) ? 0  : rawOffset);

  const [sessions, total] = await Promise.all([
    db.focusSession.findMany({
      where:   { userId: session.user.id },
      orderBy: { completedAt: "desc" },
      take,
      skip,
      select: {
        id:          true,
        durationMin: true,
        mode:        true,
        category:    true,
        task:        true,
        xpEarned:    true,
        coinsEarned: true,
        completedAt: true,
      },
    }),
    db.focusSession.count({ where: { userId: session.user.id } }),
  ]);

  return apiSuccess({ sessions, total, take, skip });
}
