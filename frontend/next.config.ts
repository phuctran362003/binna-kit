import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Static export: Nginx serves the generated HTML/JS/CSS directly.
  output: "export",
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  reactStrictMode: true,
};

export default nextConfig;
