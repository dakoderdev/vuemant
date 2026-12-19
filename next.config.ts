import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The parent folder has its own lockfile, so pin the root to this project.
  turbopack: { root: __dirname },
};

export default nextConfig;
