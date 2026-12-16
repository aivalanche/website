/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    optimizePackageImports: ['@phosphor-icons/react', 'lucide-react'],
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    domains: ['www.tree-eqs.com', 'tree-eqs.com'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },
  reactStrictMode: true,
  swcMinify: true,
  compress: true,
  poweredByHeader: false, // Remove the X-Powered-By header for security
  async redirects() {
    return [
      { source: '/pricing', destination: '/request-demo', permanent: false },
      { source: '/contact', destination: '/request-demo', permanent: false },
      { source: '/download', destination: '/request-evaluation', permanent: false },
      ...['/product', '/instruments', '/agents', '/protocols', '/docs', '/changelog', '/openclaw'].map((source) => ({
        source,
        destination: '/',
        permanent: false,
      })),
    ]
  },
  headers: async () => {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
        ],
      },
    ]
  },
}

module.exports = nextConfig
