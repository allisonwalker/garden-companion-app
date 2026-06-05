/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  serverExternalPackages: [
    "@anthropic-ai/sdk",
    "@prisma/client",
    "prisma",
  ],
};

export default nextConfig;
