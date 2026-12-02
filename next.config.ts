import type { NextConfig } from "next";

// GitHub Pages serves this repo at https://nikhil3297.github.io/nikhil-portfolio/
// The base path is only applied to production builds, so `npm run dev` still works at localhost:3000/.
const basePath = process.env.NODE_ENV === "production" ? "/nikhil-portfolio" : "";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  images: { unoptimized: true },
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
};

export default nextConfig;
