// app/(app)/planner/page.tsx
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import PlannerClient from "./PlannerClient";

export const metadata = { title: "Smart Planner — FocusPet" };

export default async function PlannerPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  return <PlannerClient />;
}
