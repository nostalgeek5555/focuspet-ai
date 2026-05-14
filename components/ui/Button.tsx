// components/ui/Button.tsx
import { cn } from "@/lib/utils";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?:  "primary" | "outline" | "ghost" | "danger";
  size?:     "sm" | "md" | "lg";
  loading?:  boolean;
  children:  React.ReactNode;
}

const VARIANTS = {
  primary: "bg-teal-400 text-white hover:bg-teal-500 disabled:opacity-50",
  outline: "border-2 border-teal-400 text-teal-400 bg-transparent hover:bg-teal-50",
  ghost:   "text-gray-400 bg-transparent hover:text-gray-600",
  danger:  "bg-red-50 text-red-700 hover:bg-red-100",
};

const SIZES = {
  sm: "py-2 px-4 text-[13px] rounded-xl",
  md: "py-[14px] px-5 text-[14px] rounded-2xl",
  lg: "py-[15px] px-6 text-[15px] rounded-2xl w-full",
};

export default function Button({
  variant  = "primary",
  size     = "lg",
  loading  = false,
  className,
  children,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      aria-busy={loading}
      disabled={disabled || loading}
      className={cn(
        "font-extrabold transition-all active:scale-[.98] disabled:cursor-not-allowed",
        VARIANTS[variant],
        SIZES[size],
        className
      )}
      {...props}
    >
      {loading ? (
        <span className="flex items-center justify-center gap-2">
          <span aria-hidden="true" className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
          <span className="sr-only">Loading</span>
          Loading...
        </span>
      ) : (
        children
      )}
    </button>
  );
}
