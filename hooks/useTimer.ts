// hooks/useTimer.ts
// Custom hook that drives the focus session countdown timer

import { useEffect, useRef } from "react";
import { useFocusStore } from "@/store";

export function useTimer() {
  const phase  = useFocusStore((s) => s.phase);
  const tick   = useFocusStore((s) => s.tick);
  const finish = useFocusStore((s) => s.finish);
  const remaining = useFocusStore((s) => s.remainingSeconds);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (phase === "active") {
      intervalRef.current = setInterval(() => {
        tick();
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [phase, tick]);

  // Auto-finish when timer hits 0
  useEffect(() => {
    if (phase === "active" && remaining === 0) {
      finish();
    }
  }, [phase, remaining, finish]);
}
