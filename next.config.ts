import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
