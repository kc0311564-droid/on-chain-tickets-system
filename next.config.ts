import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    // Ensure Turbopack uses this project directory as the workspace root.
    // Prevents `Next.js inferred your workspace root` warnings.
    root: __dirname,
  },
  experimental: {
    // Reduce worker count to lower memory usage during build
    cpus: 1,
  },
};

export default nextConfig;
