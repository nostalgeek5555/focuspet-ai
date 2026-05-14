// store/index.ts
// Barrel export — import all stores from one place

export { usePetStore }     from "./usePetStore";
export { useEconomyStore } from "./useEconomyStore";
export { useFocusStore }   from "./useFocusStore";
export { useUIStore }      from "./useUIStore";

// Type exports
export type { SessionReward } from "@/types";
