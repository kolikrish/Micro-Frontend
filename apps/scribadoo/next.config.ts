import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  assetPrefix: "/scribadoo-static",
  transpilePackages: ["@repo/ui", "@repo/local-db"],
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    root: path.join(__dirname, "../.."),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
