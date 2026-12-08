import type { NextConfig } from "next";

const defaultApiOrigin = process.env.NODE_ENV === "production"
  ? "https://api.wheresthatfrom.com.au"
  : "http://localhost:5000";
const apiOrigin = (process.env.API_PROXY_TARGET || defaultApiOrigin).replace(/\/+$/, "");

const nextConfig: NextConfig = {
  async rewrites() {
    return [{
      source: "/api/:path*",
      destination: `${apiOrigin}/api/:path*`,
    }];
  },
};

export default nextConfig;
