import path from "node:path";
import type { NextConfig } from "next";

const blogDomain = process.env.BLOG_DOMAIN ?? "http://localhost:3001";

const nextConfig: NextConfig = {
  transpilePackages: ["@repo/ui"],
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
        source: "/blog",
        destination: `${blogDomain}/blog`,
      },
      {
        source: "/blog/:path+",
        destination: `${blogDomain}/blog/:path+`,
      },
      {
        source: "/blog-static/:path+",
        destination: `${blogDomain}/blog-static/:path+`,
      },
    ];
  },
};

export default nextConfig;