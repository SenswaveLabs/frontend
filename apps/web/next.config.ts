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
  async rewrites() {
    if (process.env.NODE_ENV !== 'development') {
      return [];
    }

    const backendUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, '');
    if (!backendUrl) {
      return [];
    }

    return [
      {
        source: '/api/:path*',
        destination: `${backendUrl}/api/:path*`,
      },
      {
        source: '/signalr/:path*',
        destination: `${backendUrl}/signalr/:path*`,
      },
    ];
  },
};

export default nextConfig;
