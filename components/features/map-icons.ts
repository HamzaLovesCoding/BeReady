import L from "leaflet";
import { CATEGORY_META, type PlaceCategory } from "@/lib/map";
import type { LocationSource } from "@/hooks/useLocation";

// White, currentColor SVG glyphs sized by `.map-pin svg` in globals.css.
const GLYPHS: Record<PlaceCategory, string> = {
  shelter:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5 12 4l9 6.5"/><path d="M5 9.5V20h14V9.5"/></svg>',
  hospital:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 6v12"/><path d="M6 12h12"/></svg>',
  gas:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 20V5a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v15"/><path d="M4 20h10"/><path d="M13 9h2.5L18 11v6a1.5 1.5 0 0 1-3 0v-3h-2"/></svg>',
  water:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3s6 6 6 10a6 6 0 1 1-12 0c0-4 6-10 6-10Z"/></svg>',
  pharmacy:
    '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M9.5 3h5v6h6v5h-6v6h-5v-6h-6V9h6z"/></svg>',
  fire_station:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.4-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5Z"/></svg>',
  police:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 5 6v6c0 4 3 6.5 7 8 4-1.5 7-4 7-8V6z"/></svg>',
};

// Built once per category at module load — never re-created on render.
const PLACE_ICONS: Record<PlaceCategory, L.DivIcon> = Object.fromEntries(
  (Object.keys(CATEGORY_META) as PlaceCategory[]).map((category) => [
    category,
    L.divIcon({
      className: "",
      html: `<div class="map-pin" style="background:${CATEGORY_META[category].color}">${GLYPHS[category]}</div>`,
      iconSize: [28, 28],
      iconAnchor: [14, 14],
    }),
  ])
) as Record<PlaceCategory, L.DivIcon>;

export function placeIcon(category: PlaceCategory): L.DivIcon {
  return PLACE_ICONS[category];
}

const USER_ICONS: Record<LocationSource, L.DivIcon> = {
  auto: userDivIcon("auto"),
  manual: userDivIcon("manual"),
  fallback: userDivIcon("fallback"),
};

function userDivIcon(source: LocationSource): L.DivIcon {
  return L.divIcon({
    className: "",
    html: `<span class="map-user-dot map-user-dot--${source}"></span>`,
    iconSize: [16, 16],
    iconAnchor: [8, 8],
  });
}

export function userIcon(source: LocationSource): L.DivIcon {
  return USER_ICONS[source];
}
