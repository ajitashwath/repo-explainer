import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Proxy API calls to the backend during development
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: "https://repo-explainer-srv.vercel.app/api/:path*",
      },
    ];
  },
};

export default nextConfig;
