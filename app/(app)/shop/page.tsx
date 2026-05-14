// app/(app)/shop/page.tsx
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import ShopClient from "./ShopClient";

export const metadata = { title: "Shop — FocusPet" };

export default async function ShopPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const economy = await db.economy.findUnique({
    where:  { userId: session.user.id },
    select: { coins: true },
  });

  return <ShopClient coins={economy?.coins ?? 0} />;
}
