import withSerwistInit from "@serwist/next";

const withSerwist = withSerwistInit({
  swSrc: "app/sw.ts",
  swDest: "public/sw.js",
  // Disable SW in dev to avoid stale-asset confusion
  disable: process.env.NODE_ENV === "development",
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Required for Leaflet static assets
  images: { unoptimized: true },
  webpack: (config) => {
    // Let us `import` the .geojson data files as bundled JSON so the map's
    // routes/places are available offline without a runtime fetch.
    config.module.rules.push({ test: /\.geojson$/, type: "json" });
    return config;
  },
};

export default withSerwist(nextConfig);
