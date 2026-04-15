import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  eslint: {
    // Don't fail the Vercel build on lint warnings
    ignoreDuringBuilds: true,
  },
  typescript: {
    // Type errors are caught locally; don't block Vercel deploys
    ignoreBuildErrors: false,
  },
};

export default nextConfig;
