// components/ui/Card.tsx
import { cn } from "@/lib/utils";

interface CardProps {
  children:   React.ReactNode;
  className?: string;
  onClick?:   () => void;
}

export default function Card({ children, className, onClick }: CardProps) {
  return (
    <div
      onClick={onClick}
      className={cn(
        "rounded-[22px] bg-white p-4",
        "shadow-[0_2px_16px_rgba(0,0,0,.06)]",
        onClick && "cursor-pointer active:scale-[.99] transition-transform",
        className
      )}
    >
      {children}
    </div>
  );
}
