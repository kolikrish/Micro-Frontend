import path from "node:path";
import type { NextConfig } from "next";

const scribadooOrigin = "http://localhost:3001";

const nextConfig: NextConfig = {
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
  async rewrites() {
    return [
      {
        source: "/dashboard",
        destination: `${scribadooOrigin}/dashboard`,
      },
      {
        source: "/dashboard/:path+",
        destination: `${scribadooOrigin}/dashboard/:path+`,
      },
      {
        source: "/batches",
        destination: `${scribadooOrigin}/batches`,
      },
      {
        source: "/batches/:path+",
        destination: `${scribadooOrigin}/batches/:path+`,
      },
      {
        source: "/attendance",
        destination: `${scribadooOrigin}/attendance`,
      },
      {
        source: "/attendance/:path+",
        destination: `${scribadooOrigin}/attendance/:path+`,
      },
      {
        source: "/students",
        destination: `${scribadooOrigin}/students`,
      },
      {
        source: "/students/:path+",
        destination: `${scribadooOrigin}/students/:path+`,
      },
      {
        source: "/fees",
        destination: `${scribadooOrigin}/fees`,
      },
      {
        source: "/fees/:path+",
        destination: `${scribadooOrigin}/fees/:path+`,
      },
      {
        source: "/scribadoo-static/:path+",
        destination: `${scribadooOrigin}/scribadoo-static/:path+`,
      },
    ];
  },
};

export default nextConfig;
