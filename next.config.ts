import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // API routes (MongoDB, file ops) require a server — not compatible with static export.
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
