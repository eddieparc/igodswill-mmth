import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "file.happyorder.co.kr",
        pathname: "/image/prod/**",
      },
    ],
  },
};

export default nextConfig;
