import type { NextConfig } from 'next';
import path from 'node:path';

const nextConfig: NextConfig = {
  output: 'standalone',
  outputFileTracingRoot: path.resolve(import.meta.dirname, '../..'),
  productionBrowserSourceMaps: true,
  experimental: {
    serverSourceMaps: true,
  },
  transpilePackages: [
    '@workspace/ui',
    '@workspace/types',
    '@workspace/utils',
    '@workspace/stores',
    '@workspace/components',
  ],
};

export default nextConfig;
