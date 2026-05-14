// components/ui/ProgressBar.tsx
import { cn } from "@/lib/utils";

interface ProgressBarProps {
  value:     number;   // 0–100
  color?:    string;
  height?:   number;
  className?: string;
}

export default function ProgressBar({ value, color, height = 6, className }: ProgressBarProps) {
  const pct = Math.min(100, Math.max(0, value));
  return (
    <div
      role="progressbar"
      aria-valuenow={Math.round(pct)}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cn("rounded-full overflow-hidden bg-gray-100", className)}
      style={{ height }}
    >
      <div
        className="h-full rounded-full transition-[width] duration-500"
        style={{
          width:      `${pct}%`,
          background: color ?? "#1D9E75",
        }}
      />
    </div>
  );
}
