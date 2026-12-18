import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'standalone',
  transpilePackages: [
    '@workspace/ui',
    '@workspace/types',
    '@workspace/utils',
    '@workspace/stores',
    '@workspace/components',
  ],
};

export default nextConfig;
