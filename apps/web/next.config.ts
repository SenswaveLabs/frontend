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
  async rewrites() {
    const backendUrl = process.env.BACKEND_API_URL || 'https://api-dev.senswave.net';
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
