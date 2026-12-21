// The download button leads to the installer's own address, and browsers apply
// form-action to that redirect too.
const installerOrigin = process.env.LABFLOW_INSTALLER_URL ? new URL(process.env.LABFLOW_INSTALLER_URL).origin : ''

// 'unsafe-inline' is needed because Next.js puts inline scripts into pages that
// are built in advance. Development also needs eval.
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === 'development' ? " 'unsafe-eval'" : ''}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "object-src 'none'",
  "base-uri 'self'",
  `form-action 'self' ${installerOrigin}`.trim(),
  "frame-ancestors 'self'", // The admin heatmap shows our own pages in a frame.
].join('; ')

/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    optimizePackageImports: ['@phosphor-icons/react', 'lucide-react'],
  },
  // No page uses the image optimizer, so its public endpoint stays off.
  images: { unoptimized: true },
  reactStrictMode: true,
  compress: true,
  poweredByHeader: false, // Remove the X-Powered-By header for security
  async redirects() {
    return [
      { source: '/pricing', destination: '/request-demo', permanent: false },
      { source: '/contact', destination: '/request-demo', permanent: false },
      { source: '/download', destination: '/request-evaluation', permanent: false },
      ...[
        '/product',
        '/instruments',
        '/agents',
        '/protocols',
        '/docs',
        '/changelog',
        '/openclaw',
        '/reddit-monitor',
      ].map((source) => ({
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
            value: 'SAMEORIGIN',
          },
          {
            key: 'Content-Security-Policy',
            value: contentSecurityPolicy,
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=31536000',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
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
