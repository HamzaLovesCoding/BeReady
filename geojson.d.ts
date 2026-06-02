// Ambient typing for `.geojson` imports. Webpack treats these files as JSON
// (see next.config.mjs), and the global `GeoJSON` namespace ships with
// @types/geojson (a dependency of @types/leaflet).
declare module "*.geojson" {
  const value: GeoJSON.FeatureCollection;
  export default value;
}
