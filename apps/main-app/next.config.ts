import path from "node:path";
import type { NextConfig } from "next";

const scribadooDomain =
  process.env.SCRIBADOO_DOMAIN ?? "http://localhost:3001";

const nextConfig: NextConfig = {
  transpilePackages: ["@repo/ui", "@repo/supabase"],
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
        destination: `${scribadooDomain}/dashboard`,
      },
      {
        source: "/dashboard/:path+",
        destination: `${scribadooDomain}/dashboard/:path+`,
      },
      {
        source: "/batches",
        destination: `${scribadooDomain}/batches`,
      },
      {
        source: "/batches/:path+",
        destination: `${scribadooDomain}/batches/:path+`,
      },
      {
        source: "/attendance",
        destination: `${scribadooDomain}/attendance`,
      },
      {
        source: "/attendance/:path+",
        destination: `${scribadooDomain}/attendance/:path+`,
      },
      {
        source: "/students",
        destination: `${scribadooDomain}/students`,
      },
      {
        source: "/students/:path+",
        destination: `${scribadooDomain}/students/:path+`,
      },
      {
        source: "/fees",
        destination: `${scribadooDomain}/fees`,
      },
      {
        source: "/fees/:path+",
        destination: `${scribadooDomain}/fees/:path+`,
      },
      {
        source: "/scribadoo-static/:path+",
        destination: `${scribadooDomain}/scribadoo-static/:path+`,
      },
    ];
  },
};

export default nextConfig;
