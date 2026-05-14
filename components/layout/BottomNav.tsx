"use client";
// components/layout/BottomNav.tsx

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Timer, ShoppingBag, User } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/home",    label: "Home",    Icon: Home        },
  { href: "/focus",   label: "Focus",   Icon: Timer       },
  { href: "/shop",    label: "Shop",    Icon: ShoppingBag },
  { href: "/profile", label: "Profile", Icon: User        },
] as const;

export default function BottomNav({ userId }: { userId: string }) {
  const pathname = usePathname();

  // Determine which tab is "active" (including sub-routes)
  const activeTab = NAV_ITEMS.find((item) =>
    pathname === item.href || pathname.startsWith(item.href + "/")
  )?.href ?? "/home";

  return (
    <nav role="navigation" aria-label="Main navigation" className="flex bg-white border-t border-gray-100 pb-safe">
      {NAV_ITEMS.map(({ href, label, Icon }) => {
        const isActive = activeTab === href;
        return (
          <Link
            key={href}
            href={href}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "flex-1 flex flex-col items-center gap-[3px] py-2 cursor-pointer transition-colors",
              isActive ? "text-teal-400" : "text-gray-300"
            )}
          >
            <Icon
              size={22}
              strokeWidth={isActive ? 2.2 : 1.8}
            />
            <span
              className={cn(
                "text-[10px] font-bold",
                isActive ? "text-teal-400" : "text-gray-300"
              )}
            >
              {label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
