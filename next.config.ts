import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async headers() {
    return [{
      source: "/:path*",
      headers: [
        { key: "X-Frame-Options", value: "SAMEORIGIN" },
        { key: "X-Content-Type-Options", value: "nosniff" },
        { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      ],
    }]
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "file.happyorder.co.kr",
        pathname: "/image/prod/**",
      },
      {
        protocol: "https",
        hostname: "mmthcoffee.coconutatelier.com",
        pathname: "/images/**",
      },
    ],
  },
};

export default nextConfig;
