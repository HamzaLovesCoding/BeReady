"use client";

import { CATEGORY_META, type PlaceCategory } from "@/lib/map";
import { useT } from "@/lib/i18n";

const PIN_ORDER: PlaceCategory[] = [
  "shelter",
  "hospital",
  "gas",
  "water",
  "pharmacy",
  "fire_station",
  "police",
];

/** Top-left key explaining pin colors and route line styles. */
export function MapLegend() {
  const t = useT();
  return (
    <div className="pointer-events-none absolute left-3 top-3 z-[1000] max-w-[10rem] rounded-xl border border-zinc-800 bg-zinc-950/85 p-2.5 text-xs text-zinc-300 shadow-lg backdrop-blur">
      <ul className="space-y-1.5">
        {PIN_ORDER.map((category) => (
          <li key={category} className="flex items-center gap-2">
            <span
              className="h-3 w-3 shrink-0 rounded-full border border-zinc-50/70"
              style={{ backgroundColor: CATEGORY_META[category].color }}
              aria-hidden
            />
            {t(`map.cat.${category}`)}
          </li>
        ))}
      </ul>
      <div className="my-2 h-px bg-zinc-800" />
      <ul className="space-y-1.5">
        <li className="flex items-center gap-2">
          <span className="h-[3px] w-5 shrink-0 rounded-full bg-red-600" aria-hidden />
          {t("map.primaryRoute")}
        </li>
        <li className="flex items-center gap-2">
          <span
            className="h-0 w-5 shrink-0 border-t-2 border-dashed border-amber-500"
            aria-hidden
          />
          {t("map.alternateRoute")}
        </li>
      </ul>
    </div>
  );
}
