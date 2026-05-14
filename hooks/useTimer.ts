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
    if (intervalRef.current) return;
    nextTickAt.current = Date.now() + 1000;
    intervalRef.current = setInterval(() => {
      const drift = Date.now() - nextTickAt.current;
      nextTickAt.current += 1000;
      tick();
      // Drift > 200ms: clear and reschedule to correct
      if (drift > 200 && intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
        const correction = Math.max(0, 1000 - drift);
        nextTickAt.current = Date.now() + correction;
        intervalRef.current = setInterval(() => {
          nextTickAt.current += 1000;
          tick();
        }, correction);
      }
    }, 1000);
  }

  function stopInterval() {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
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
