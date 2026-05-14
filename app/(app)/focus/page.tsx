// app/(app)/focus/page.tsx
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import FocusClient from "./FocusClient";

export const metadata = { title: "Focus — FocusPet" };

export default async function FocusPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const pet = await db.pet.findUnique({
    where: { userId: session.user.id },
    select: { petId: true, stage: true, name: true },
  });

  return <FocusClient petId={pet?.petId ?? 1} petStage={pet?.stage ?? "SPROUT"} petName={pet?.name ?? "Minty"} />;
}
