import { useEffect, useRef } from "react";
import { useFocusStore } from "@/store";

export function useTimer() {
  const phase     = useFocusStore((s) => s.phase);
  const tick      = useFocusStore((s) => s.tick);
  const finish    = useFocusStore((s) => s.finish);
  const remaining = useFocusStore((s) => s.remainingSeconds);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const nextTickAt  = useRef<number>(0);

  function startInterval() {
    if (intervalRef.current !== null) return;

    function scheduleTick() {
      const delay = Math.max(0, nextTickAt.current - Date.now());
      intervalRef.current = setTimeout(() => {
        if (intervalRef.current === null) return; // stopped
        tick();
        nextTickAt.current += 1000;
        intervalRef.current = null;
        scheduleTick();
      }, delay) as unknown as ReturnType<typeof setInterval>;
    }

    nextTickAt.current = Date.now() + 1000;
    scheduleTick();
  }

  function stopInterval() {
    if (intervalRef.current !== null) {
      clearTimeout(intervalRef.current as unknown as ReturnType<typeof setTimeout>);
      intervalRef.current = null;
    }
  }

  useEffect(() => {
    if (phase === "active") {
      startInterval();
    } else {
      stopInterval();
    }
    return stopInterval;
  // tick is a stable Zustand selector ref; phase drives the effect
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, tick]);

  // Pause timer when tab is hidden; resume when visible
  useEffect(() => {
    function handleVisibilityChange() {
      if (document.hidden) {
        stopInterval();
      } else if (phase === "active") {
        startInterval();
      }
    }
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, tick]);

  // Auto-finish when timer hits 0
  useEffect(() => {
    if (phase === "active" && remaining === 0) {
      finish();
    }
  }, [phase, remaining, finish]);
}
