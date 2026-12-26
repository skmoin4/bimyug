import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Study material is uploaded through a server action; the default limit is 1 MB.
    serverActions: { bodySizeLimit: "26mb" },
  },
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
