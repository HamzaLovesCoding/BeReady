export const DEMO_REGION = {
  name: "Marin County, CA",
  center: [38.1074, -122.5697] as [number, number],
  bounds: [
    [37.85, -122.85],
    [38.35, -122.30],
  ] as [[number, number], [number, number]],
  zoomRange: [11, 15] as [number, number],
  defaultZoom: 12,
};

export const DEMO_PRESETS = [
  { label: "Novato, CA (home)", coords: [38.1074, -122.5697] as [number, number], scenario: "Default location" },
  { label: "Paradise, CA", coords: [39.7596, -121.6219] as [number, number], scenario: "Wildfire (2018 Camp Fire)" },
  { label: "New Orleans, LA", coords: [29.9511, -90.0715] as [number, number], scenario: "Hurricane (Katrina region)" },
  { label: "Houston, TX", coords: [29.7604, -95.3698] as [number, number], scenario: "Flood (Harvey region)" },
  { label: "Anchorage, AK", coords: [61.2181, -149.9003] as [number, number], scenario: "Earthquake" },
] as const;
