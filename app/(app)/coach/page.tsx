// app/(app)/coach/page.tsx
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import CoachClient from "./CoachClient";

export const metadata = { title: "AI Coach — FocusPet" };

export default async function CoachPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const [pet, economy] = await Promise.all([
    db.pet.findUnique({ where: { userId: session.user.id } }),
    db.economy.findUnique({ where: { userId: session.user.id } }),
  ]);

  return (
    <CoachClient
      petId={pet?.petId ?? 1}
      petStage={pet?.stage ?? "SPROUT"}
      petName={pet?.name ?? "Minty"}
      level={economy?.level ?? 1}
      streak={economy?.streak ?? 0}
    />
  );
}
