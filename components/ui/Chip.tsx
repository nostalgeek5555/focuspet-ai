// components/ui/Chip.tsx
import { cn } from "@/lib/utils";

type ChipVariant = "green" | "gold" | "purple" | "blue" | "red" | "gray";

const VARIANTS: Record<ChipVariant, string> = {
  green:  "bg-[#E1F5EE] text-[#0F6E56]",
  gold:   "bg-[#FEF3CD] text-[#7A5200]",
  purple: "bg-[#F0E8FF] text-[#5B21B6]",
  blue:   "bg-[#DBEAFE] text-[#1E40AF]",
  red:    "bg-[#FEE2E2] text-[#991B1B]",
  gray:   "bg-gray-100  text-gray-500",
};

interface ChipProps {
  children:  React.ReactNode;
  variant?:  ChipVariant;
  className?: string;
}

export default function Chip({ children, variant = "green", className }: ChipProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 px-[11px] py-1 rounded-full text-[11px] font-extrabold",
        VARIANTS[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
