// app/(app)/premium/page.tsx
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import PremiumClient from "./PremiumClient";

export const metadata = { title: "FocusPet Premium" };

export default async function PremiumPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const subscription = await db.subscription.findUnique({
    where: { userId: session.user.id },
  });

  const isPremium =
    subscription?.plan === "PREMIUM_MONTHLY" ||
    subscription?.plan === "PREMIUM_ANNUAL";

  // Already premium — go back
  if (isPremium) redirect("/home");

  return <PremiumClient />;
}
