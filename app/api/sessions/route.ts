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
  const take = Math.min(50, parseInt(searchParams.get("limit") ?? "10"));
  const skip = parseInt(searchParams.get("offset") ?? "0");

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
