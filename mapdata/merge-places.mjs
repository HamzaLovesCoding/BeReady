// Merge the raw Overpass export (mapdata/places-raw.geojson) into the app's
// curated places file (data/places.geojson). Keeps the hand-curated entries and
// appends mapped OSM entries, deduped by name + coordinates within 0.001°.
//
// Run: node mapdata/merge-places.mjs
import { readFileSync, writeFileSync } from "node:fs";

const RAW = "mapdata/places-raw.geojson";
const CURATED = "data/places.geojson";
const DEDUPE_DEG = 0.001;

// OSM amenity tag → our place category. school + place_of_worship are intentionally
// dropped (they bloat the map with low-value pins); only community_centre → shelter.
const AMENITY_TO_TYPE = {
  hospital: "hospital",
  clinic: "hospital",
  pharmacy: "pharmacy",
  fire_station: "fire_station",
  police: "police",
  fuel: "gas",
  community_centre: "shelter",
};

const round5 = (n) => Math.round(n * 1e5) / 1e5;
const normName = (name) => String(name ?? "").trim().toLowerCase();

function coordsOf(ft) {
  if (ft.geometry?.type === "Point" && Array.isArray(ft.geometry.coordinates)) {
    return ft.geometry.coordinates; // [lng, lat]
  }
  const c = ft.properties?.center; // ways exported without inlined point geometry
  if (Array.isArray(c)) return c;
  if (c && typeof c === "object") return [c.lon ?? c.lng, c.lat];
  return null;
}

function buildAddress(p) {
  const num = p["addr:housenumber"];
  const street = p["addr:street"];
  const city = p["addr:city"];
  const parts = [];
  if (num && street) parts.push(`${num} ${street}`);
  else if (street) parts.push(street);
  if (city) parts.push(city);
  return parts.length ? parts.join(", ") : undefined;
}

function isDuplicate(cand, kept) {
  const [lng, lat] = cand.geometry.coordinates;
  const name = normName(cand.properties.name);
  return kept.some((k) => {
    const [klng, klat] = k.geometry.coordinates;
    return (
      normName(k.properties.name) === name &&
      Math.abs(klng - lng) <= DEDUPE_DEG &&
      Math.abs(klat - lat) <= DEDUPE_DEG
    );
  });
}

const raw = JSON.parse(readFileSync(RAW, "utf8"));
const curated = JSON.parse(readFileSync(CURATED, "utf8"));

// Curated entries come first and are never dropped.
const kept = [...curated.features];
const curatedCount = kept.length;

const stats = { skippedAmenity: 0, skippedNoName: 0, skippedNoCoords: 0, duplicates: 0, added: 0 };

for (const ft of raw.features) {
  const p = ft.properties ?? {};
  const type = AMENITY_TO_TYPE[p.amenity];
  if (!type) {
    stats.skippedAmenity++;
    continue;
  }
  const name = (p.name ?? "").trim();
  if (!name) {
    stats.skippedNoName++;
    continue;
  }
  const coords = coordsOf(ft);
  if (!coords) {
    stats.skippedNoCoords++;
    continue;
  }

  const properties = { name, type };
  const address = buildAddress(p);
  if (address) properties.address = address;
  const phone = p.phone ?? p["contact:phone"];
  if (phone) properties.phone = String(phone).replace(/[^\d+]/g, "");

  const feature = {
    type: "Feature",
    properties,
    geometry: { type: "Point", coordinates: [round5(coords[0]), round5(coords[1])] },
  };

  if (isDuplicate(feature, kept)) {
    stats.duplicates++;
    continue;
  }
  kept.push(feature);
  stats.added++;
}

// Write one feature per line to match the existing curated file's style.
const lines = kept.map((f) => `    ${JSON.stringify(f)}`).join(",\n");
const out = `{\n  "type": "FeatureCollection",\n  "features": [\n${lines}\n  ]\n}\n`;
writeFileSync(CURATED, out);

const byType = {};
for (const f of kept) {
  const t = f.properties.type;
  byType[t] = (byType[t] || 0) + 1;
}

console.log("Curated kept:", curatedCount, "| OSM added:", stats.added, "| total:", kept.length);
console.log("Skipped — amenity:", stats.skippedAmenity, "no name:", stats.skippedNoName, "no coords:", stats.skippedNoCoords, "duplicates:", stats.duplicates);
console.log("Features per type:", JSON.stringify(byType, null, 2));
