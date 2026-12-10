import type { NextConfig } from "next";

// Optional sub-path hosting, e.g. /binnakit (leave empty for a root domain).
const basePath = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/$/, "");

const nextConfig: NextConfig = {
  // Static export: Nginx serves the generated HTML/JS/CSS directly.
  output: "export",
  trailingSlash: true,
  basePath: basePath || undefined,
  assetPrefix: basePath || undefined,
  images: {
    unoptimized: true,
  },
  reactStrictMode: true,
};

export default nextConfig;
