import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // Cache Components (PPR-style static/dynamic boundaries) is overkill for an
  // app that's dynamic and personalized on nearly every page (auth, DB-backed
  // news/history) — left off so every page just renders normally per-request.
  // Article images come from arbitrary third-party domains (whichever outlet
  // published them), so next/image is used with `unoptimized` on those images
  // rather than an allowlist of remote patterns.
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
