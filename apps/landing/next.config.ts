import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  transpilePackages: [
    '@workspace/ui',
    '@workspace/types',
    '@workspace/utils',
    '@workspace/stores',
    '@workspace/components',
  ],
};

export default nextConfig;
