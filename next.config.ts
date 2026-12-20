import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The parent folder has its own lockfile, so pin the root to this project.
  turbopack: { root: __dirname },
  // Lets phones on the home network load the dev site. Has no effect in production.
  allowedDevOrigins: ["192.168.100.*"],
  // An object, not a URL: a URL here would reject the ?v= that Shopify adds to its images.
  images: { remotePatterns: [{ protocol: "https", hostname: "cdn.shopify.com", pathname: "/s/files/**" }] },
};

export default nextConfig;
