import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  href: string;
  label: string;
  description?: string;
  Icon: LucideIcon;
  /** Tailwind text-color class for the icon. */
  iconColor?: string;
  /** Tailwind background class for the tinted icon tile. */
  iconBg?: string;
  badge?: string;
};

export function FeatureTile({
  href,
  label,
  description,
  Icon,
  iconColor = "text-red-400",
  iconBg = "bg-zinc-800",
  badge,
}: Props) {
  return (
    <Link
      href={href}
      className="flex items-center gap-4 rounded-xl border border-zinc-800 bg-zinc-900 p-5 transition duration-200 ease-out hover:bg-zinc-800/50 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
    >
      <span className={cn("flex h-12 w-12 shrink-0 items-center justify-center rounded-xl", iconBg, iconColor)}>
        <Icon className="h-6 w-6" aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-lg font-semibold text-zinc-50">{label}</p>
        {description && <p className="mt-0.5 truncate text-sm text-zinc-400">{description}</p>}
      </div>
      {badge && (
        <span className="shrink-0 rounded-full bg-red-600 px-2 py-0.5 text-xs font-semibold text-white">
          {badge}
        </span>
      )}
      <ChevronRight className="h-5 w-5 shrink-0 text-zinc-600" aria-hidden />
    </Link>
  );
}
