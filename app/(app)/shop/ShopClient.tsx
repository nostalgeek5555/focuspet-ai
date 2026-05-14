"use client";
// app/(app)/shop/ShopClient.tsx

import { useState } from "react";
import { useEconomyStore, useUIStore } from "@/store";
import { formatCoins } from "@/lib/utils";
import type { ShopItem } from "@/types";

const SHOP_ITEMS: Record<string, ShopItem[]> = {
  food: [
    { id: "apple",   name: "Apple",   emoji: "🍎", price: 40,  category: "food", effect: { stat: "hunger",  delta: 15 }, access: "free" },
    { id: "carrot",  name: "Carrot",  emoji: "🥕", price: 35,  category: "food", effect: { stat: "hunger",  delta: 10 }, access: "free" },
    { id: "fish",    name: "Fish",    emoji: "🐟", price: 80,  category: "food", effect: { stat: "energy",  delta: 20 }, access: "free" },
    { id: "cookie",  name: "Cookie",  emoji: "🍪", price: 60,  category: "food", effect: { stat: "mood",    delta: 15 }, access: "free" },
    { id: "honey",   name: "Honey",   emoji: "🍯", price: 120, category: "food", effect: { stat: "mood",    delta: 25 }, access: "free" },
    { id: "salad",   name: "Salad",   emoji: "🥗", price: 50,  category: "food", effect: { stat: "hygiene", delta: 20 }, access: "free" },
  ],
  accessories: [
    { id: "bowtie",  name: "Bow Tie",  emoji: "🎀", price: 200, category: "accessory", access: "free"    },
    { id: "tophat",  name: "Top Hat",  emoji: "🎩", price: 350, category: "accessory", access: "free"    },
    { id: "glasses", name: "Glasses",  emoji: "🕶", price: 280, category: "accessory", access: "free"    },
    { id: "crown",   name: "Crown",    emoji: "👑", price: 800, category: "accessory", access: "premium" },
  ],
  backgrounds: [
    { id: "forest",  name: "Forest",   emoji: "🌲", price: 300, category: "background", access: "free" },
    { id: "beach",   name: "Beach",    emoji: "🏖", price: 300, category: "background", access: "free" },
    { id: "space",   name: "Space",    emoji: "🌌", price: 500, category: "background", access: "free" },
    { id: "garden",  name: "Garden",   emoji: "🌸", price: 280, category: "background", access: "free" },
  ],
  special: [
    { id: "lantern", name: "Lantern",  emoji: "🏮", price: 0,   category: "special", access: "free" },
    { id: "elixir",  name: "Elixir",   emoji: "🧪", price: 350, category: "special", effect: { stat: "all", delta: 20 }, access: "free" },
    { id: "xpboost", name: "XP Boost", emoji: "⭐", price: 400, category: "special", effect: { stat: "mood", delta: 20 }, access: "free" },
    { id: "charm",   name: "Charm",    emoji: "🔮", price: 180, category: "special", access: "free" },
  ],
};

const TABS = [
  { key: "food",        label: "🍎 Food"     },
  { key: "accessories", label: "🎀 Acc."     },
  { key: "backgrounds", label: "🌲 BGs"      },
  { key: "special",     label: "✨ Special"  },
] as const;

const ITEM_BG: Record<string, string> = {
  apple:   "#FEE2E2", carrot: "#FEF3CD", fish:    "#DBEAFE",
  cookie:  "#FEF3CD", honey:  "#FEF3CD", salad:   "#DCFCE7",
  bowtie:  "#FDE8F8", tophat: "#F3F4F6", glasses: "#DBEAFE", crown: "#FEF3CD",
  forest:  "#DCFCE7", beach:  "#FEF3CD", space:   "#1e1b4b", garden: "#FDE8F8",
  lantern: "#FEF3CD", elixir: "#E8F8F2", xpboost: "#FEF3CD", charm: "#F0E8FF",
};

interface ShopClientProps { coins: number }

export default function ShopClient({ coins: initialCoins }: ShopClientProps) {
  const [activeTab, setActiveTab] = useState<string>("food");
  const economyData = useEconomyStore((s) => s.economy);
  const spendCoins  = useEconomyStore((s) => s.spendCoins);
  const showToast   = useUIStore((s) => s.showToast);

  const currentCoins = economyData?.coins ?? initialCoins;
  const items        = SHOP_ITEMS[activeTab] ?? [];

  function handleBuy(item: ShopItem) {
    if (item.access === "premium") {
      showToast("👑 Unlock Premium to get " + item.name, "info", "#5B21B6");
      return;
    }
    if (item.price === 0) {
      showToast(`✅ ${item.emoji} ${item.name} applied for free!`);
      return;
    }
    if (currentCoins < item.price) {
      showToast(`❌ Need ${item.price} 🪙 (you have ${formatCoins(currentCoins)})`, "error");
      return;
    }
    const ok = spendCoins(item.price);
    if (ok) {
      showToast(`✅ ${item.emoji} ${item.name} purchased! −${item.price} 🪙`);
    }
  }

  return (
    <div className="flex flex-col h-full bg-[#F5F5F0]">
      {/* Header */}
      <div className="flex items-center justify-between px-5 pt-8 pb-3 flex-shrink-0">
        <h1 className="text-[20px] font-extrabold text-gray-900">Shop</h1>
        <div className="flex items-center gap-1.5 bg-[#FEF3CD] px-3 py-1.5 rounded-full">
          <span className="w-2.5 h-2.5 rounded-full bg-[#F0B429]" />
          <span className="text-[12px] font-extrabold text-[#7A5200]">{formatCoins(currentCoins)}</span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex mx-5 mb-3 bg-gray-100 rounded-xl p-0.5 flex-shrink-0">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex-1 py-2 rounded-[10px] text-[11px] font-extrabold transition-all ${
              activeTab === tab.key
                ? "bg-white text-teal-400 shadow-sm"
                : "text-gray-400"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Items grid */}
      <div className="flex-1 overflow-y-auto px-5 pb-5">
        <div className="grid grid-cols-3 gap-3">
          {items.map((item) => (
            <button
              key={item.id}
              onClick={() => handleBuy(item)}
              className="bg-white rounded-[18px] p-3 text-center shadow-sm hover:shadow-md transition-shadow active:scale-95"
            >
              <div
                className="w-[54px] h-[54px] rounded-xl mx-auto mb-2 flex items-center justify-center text-[26px]"
                style={{ background: ITEM_BG[item.id] ?? "#F0F0EE" }}
              >
                {item.emoji}
              </div>
              <p className="text-[12px] font-bold text-gray-900 truncate">
                {item.name}{item.access === "premium" ? " 👑" : ""}
              </p>
              <p
                className={`text-[11px] font-extrabold mt-0.5 ${
                  item.price === 0 ? "text-teal-400" : "text-[#F0B429]"
                }`}
              >
                {item.price === 0 ? "FREE" : `🪙 ${item.price}`}
              </p>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
