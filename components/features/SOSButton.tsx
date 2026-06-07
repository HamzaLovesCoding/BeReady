"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useT } from "@/lib/i18n";

export function SOSButton() {
  const pathname = usePathname();
  const t = useT();
  // The FAB is a shortcut to SOS — redundant (and overlapping) on the SOS screen itself.
  if (pathname.startsWith("/sos")) return null;

  return (
    <Link
      href="/sos"
      aria-label={t("sos.fabAria")}
      className={cn(
        "fixed bottom-24 right-5 z-50",
        "flex h-16 w-16 items-center justify-center rounded-full",
        "bg-red-600 text-white",
        "shadow-[0_0_30px_rgba(220,38,38,0.5)]",
        "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-red-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950",
        "transition-transform duration-200 ease-out active:scale-95"
      )}
    >
      {/* Slow pulsing outer ring */}
      <span
        className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-600 opacity-60"
        aria-hidden
      />
      <span className="relative text-lg font-black tracking-widest">SOS</span>
    </Link>
  );
}
