import path from "node:path";
import type { NextConfig } from "next";

const extraAllowedOrigins = process.env.ALLOWED_ORIGINS
  ? process.env.ALLOWED_ORIGINS.split(",")
      .map((origin) => origin.trim())
      .filter(Boolean)
  : [];

const nextConfig: NextConfig = {
  assetPrefix: "/scribadoo-static",
  transpilePackages: ["@repo/ui", "@repo/supabase"],
  experimental: {
    agentFeedback: true,
    serverActions: {
      allowedOrigins: ["localhost:3000", ...extraAllowedOrigins],
    },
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
