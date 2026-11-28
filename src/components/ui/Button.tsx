"use client";

import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "earth-existing" | "earth-vegan";

const variants: Record<Variant, string> = {
  primary:
    "bg-dawn-500/90 text-void-950 hover:bg-dawn-400 focus-visible:ring-dawn-300",
  secondary:
    "bg-white/10 text-void-50 hover:bg-white/15 border border-white/15 focus-visible:ring-void-300",
  ghost:
    "bg-transparent text-void-200 hover:bg-white/5 hover:text-white focus-visible:ring-void-400",
  "earth-existing":
    "bg-earth-existing-dark/80 text-void-50 border border-earth-existing-light/30 hover:border-earth-existing-light/60 hover:bg-earth-existing-dark focus-visible:ring-earth-existing-light",
  "earth-vegan":
    "bg-earth-vegan-dark/80 text-void-50 border border-earth-vegan-light/30 hover:border-earth-vegan-light/60 hover:bg-earth-vegan-dark focus-visible:ring-earth-vegan-light",
};

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: "sm" | "md" | "lg";
};

export const Button = forwardRef<HTMLButtonElement, Props>(
  ({ className, variant = "primary", size = "md", disabled, children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled}
        className={cn(
          "inline-flex items-center justify-center gap-2 rounded-full font-medium transition-all duration-300",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-void-950",
          "disabled:pointer-events-none disabled:opacity-50",
          size === "sm" && "px-4 py-2 text-sm",
          size === "md" && "px-6 py-3 text-base",
          size === "lg" && "px-8 py-4 text-lg",
          variants[variant],
          className
        )}
        {...props}
      >
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";
