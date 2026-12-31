import type { NextConfig } from "next";

// Every route here is fully static, so the default (non-cacheComponents) mode is
// the right fit: whole pages are prefetched before a click, and leaving the home
// page unmounts the hero canvas instead of keeping its GPU memory in the background.
const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
