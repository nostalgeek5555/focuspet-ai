// app/(app)/profile/page.tsx
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import ProfileClient from "./ProfileClient";

export const metadata = { title: "Profile — FocusPet" };

export default async function ProfilePage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const userId = session.user.id;
  const [pet, economy, subscription] = await Promise.all([
    db.pet.findUnique({ where: { userId } }),
    db.economy.findUnique({ where: { userId } }),
    db.subscription.findUnique({ where: { userId } }),
  ]);

  const isPremium =
    subscription?.plan === "PREMIUM_MONTHLY" ||
    subscription?.plan === "PREMIUM_ANNUAL";

  return (
    <ProfileClient
      user={{ id: userId, name: session.user.name, email: session.user.email, image: session.user.image, isPremium }}
      pet={pet}
      economy={economy}
    />
  );
}
