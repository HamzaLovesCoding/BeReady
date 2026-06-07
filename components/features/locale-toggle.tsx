"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useLocaleStore } from "@/stores/locale";
import { cn } from "@/lib/utils";

/**
 * EN | ES segmented pill, fixed to the top-right corner of the viewport. English is
 * the default; the choice persists in localStorage and is applied after mount to
 * avoid a hydration mismatch. Hidden on the immersive full-screen SOS screen (which
 * owns the whole viewport), mirroring how the SOS FAB hides itself there.
 */
export function LocaleToggle() {
  const locale = useLocaleStore((s) => s.locale);
  const setLocale = useLocaleStore((s) => s.setLocale);
  const hydrate = useLocaleStore((s) => s.hydrate);
  const pathname = usePathname();

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  if (pathname?.startsWith("/sos")) return null;

  return (
    <div
      role="group"
      aria-label={locale === "es" ? "Idioma" : "Language"}
      className="fixed right-3 top-3 z-[2000] flex items-center rounded-full border border-zinc-700 bg-zinc-900/90 p-0.5 text-sm font-semibold shadow-lg backdrop-blur"
    >
      <button
        type="button"
        onClick={() => setLocale("en")}
        aria-pressed={locale === "en"}
        aria-label="Switch to English"
        className={cn(
          "flex h-8 min-w-[2.25rem] items-center justify-center rounded-full px-2.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500",
          locale === "en" ? "bg-zinc-50 text-zinc-950" : "text-zinc-400 hover:text-zinc-100"
        )}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLocale("es")}
        aria-pressed={locale === "es"}
        aria-label="Switch to Spanish / Cambiar a español"
        className={cn(
          "flex h-8 min-w-[2.25rem] items-center justify-center rounded-full px-2.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500",
          locale === "es" ? "bg-zinc-50 text-zinc-950" : "text-zinc-400 hover:text-zinc-100"
        )}
      >
        ES
      </button>
    </div>
  );
}
