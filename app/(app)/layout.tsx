// app/(app)/layout.tsx
// Protected layout — all /home, /focus, /shop, /profile routes live here
// Fetches user data server-side and injects into Zustand via a client provider

import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import AppShell from "@/components/layout/AppShell";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const userId = session.user.id;

  // Load all user data in one parallel query
  const [pet, economy, subscription, dailyGoal] = await Promise.all([
    db.pet.findUnique({ where: { userId } }),
    db.economy.findUnique({ where: { userId } }),
    db.subscription.findUnique({ where: { userId } }),
    db.dailyGoal.findUnique({ where: { userId } }),
  ]);

  const isPremium =
    subscription?.plan === "PREMIUM_MONTHLY" ||
    subscription?.plan === "PREMIUM_ANNUAL";

  return (
    <AppShell
      user={{
        id:        session.user.id,
        name:      session.user.name,
        email:     session.user.email,
        image:     session.user.image,
        isPremium,
      }}
      pet={pet}
      economy={economy}
      dailyGoal={dailyGoal}
    >
      {children}
    </AppShell>
  );
}
