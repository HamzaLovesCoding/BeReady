import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default: "bg-zinc-800 text-zinc-50",
        extreme: "bg-red-950 text-red-200",
        severe: "bg-red-800 text-red-50",
        moderate: "bg-amber-600 text-amber-50",
        minor: "bg-yellow-400 text-yellow-950",
        safe: "bg-emerald-700 text-emerald-50",
        outline: "border border-zinc-700 text-zinc-400",
      },
    },
    defaultVariants: { variant: "default" },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
