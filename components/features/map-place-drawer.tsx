"use client";

import { useMemo, useRef } from "react";
import { MapPin, Navigation, Phone } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import {
  CATEGORY_META,
  buildMapsUri,
  formatDistance,
  haversineMeters,
  type Place,
} from "@/lib/map";
import { useT } from "@/lib/i18n";
import { useLocale } from "@/stores/locale";

type Props = {
  place: Place | null;
  userLoc: { lat: number; lng: number };
  onClose: () => void;
};

/** Bottom sheet shown when a map pin is tapped. */
export function MapPlaceDrawer({ place, userLoc, onClose }: Props) {
  // Retain the last place through the close animation so the body doesn't blank out.
  const lastRef = useRef<Place | null>(null);
  if (place) lastRef.current = place;
  const shown = place ?? lastRef.current;

  return (
    <Drawer open={!!place} onOpenChange={(open) => !open && onClose()}>
      <DrawerContent>
        {shown && <PlaceBody place={shown} userLoc={userLoc} />}
      </DrawerContent>
    </Drawer>
  );
}

function PlaceBody({ place, userLoc }: { place: Place; userLoc: Props["userLoc"] }) {
  const t = useT();
  const locale = useLocale();
  const meta = CATEGORY_META[place.category];
  const distance = useMemo(
    () => formatDistance(haversineMeters(userLoc, place), locale),
    [userLoc, place, locale]
  );
  const tel = place.phone ? `tel:${place.phone.replace(/[^\d+]/g, "")}` : null;
  const mapsUri = buildMapsUri(place.lat, place.lng, place.name);

  return (
    <div className="px-4 pb-5">
      <DrawerHeader className="px-0">
        <div className="flex items-center gap-2">
          <span
            className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold text-zinc-950"
            style={{ backgroundColor: meta.color }}
          >
            {t(`map.cat.${place.category}`)}
          </span>
          <span className="text-xs font-medium text-zinc-400">{distance}</span>
        </div>
        <DrawerTitle>{place.name}</DrawerTitle>
        {place.address ? (
          <DrawerDescription className="flex items-start gap-1.5">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-zinc-500" aria-hidden />
            {place.address}
          </DrawerDescription>
        ) : (
          <DrawerDescription>{t("map.emergencyLocation")}</DrawerDescription>
        )}
      </DrawerHeader>

      <div className="mt-3 flex flex-col gap-2">
        {tel && (
          <Button asChild variant="safe" className="w-full">
            <a href={tel}>
              <Phone className="h-5 w-5" aria-hidden />
              {t("map.call", { phone: formatPhone(place.phone!) })}
            </a>
          </Button>
        )}
        <Button asChild variant="outline" className="w-full">
          <a href={mapsUri} target="_blank" rel="noopener noreferrer">
            <Navigation className="h-5 w-5" aria-hidden />
            {t("map.openInMaps")}
          </a>
        </Button>
      </div>
    </div>
  );
}

/** +14152099000 → +1 (415) 209-9000 for display only. */
function formatPhone(phone: string): string {
  const m = phone.replace(/[^\d+]/g, "").match(/^\+?1?(\d{3})(\d{3})(\d{4})$/);
  return m ? `+1 (${m[1]}) ${m[2]}-${m[3]}` : phone;
}
