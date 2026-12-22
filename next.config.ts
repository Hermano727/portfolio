import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return {
      beforeFiles: [{ source: "/haruka", destination: "/haruka/index.html" }],
    };
  },
};

export default nextConfig;
