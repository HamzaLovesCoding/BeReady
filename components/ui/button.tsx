"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-lg font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950 disabled:pointer-events-none disabled:opacity-50 touch-target",
  {
    variants: {
      variant: {
        default:
          "bg-zinc-800 text-zinc-50 hover:bg-zinc-700 active:bg-zinc-600",
        destructive:
          "bg-red-600 text-white hover:bg-red-700 active:bg-red-800 shadow-lg shadow-red-900/40",
        outline:
          "border border-zinc-700 bg-transparent text-zinc-50 hover:bg-zinc-800",
        ghost:
          "bg-transparent text-zinc-400 hover:bg-zinc-800 hover:text-zinc-50",
        safe:
          "bg-emerald-600 text-white hover:bg-emerald-700 active:bg-emerald-800",
        warning:
          "bg-amber-500 text-zinc-950 hover:bg-amber-600 active:bg-amber-700",
      },
      size: {
        default: "h-12 px-6 py-3",
        sm: "h-9 px-4 text-base",
        lg: "h-14 px-8",
        icon: "h-11 w-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
