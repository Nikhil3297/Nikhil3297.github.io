import type { NextConfig } from "next";

// GitHub Pages serves this repo at the root: https://nikhil3297.github.io/
// Run `npm run deploy` to build and publish to the gh-pages branch.
const basePath = "";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  images: { unoptimized: true },
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
};

export default nextConfig;
