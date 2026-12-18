import type { NextConfig } from "next";
import createBundleAnalyzer from "@next/bundle-analyzer";

const noindexPaths = [
  '/dashboard/:path*',
  '/down',
  '/forgot-password',
  '/reset-password',
  '/signin',
  '/signup',
  '/submit-cv',
  '/unsubscribe',
  '/careers/opengraph-image.jpg',
];

const isDev = process.env.NODE_ENV === 'development';

const nextConfig: NextConfig = {
  async headers() {
    return noindexPaths.map((source) => ({
      source,
      headers: [
        {
          key: 'X-Robots-Tag',
          value: 'noindex, nofollow',
        },
      ],
    }));
  },
  async redirects() {
    return [
      {
        source: '/:path*',
        has: [
          {
            type: 'host',
            value: 'www.protonest.co',
          },
        ],
        destination: 'https://protonest.co/:path*',
        permanent: true,
      },
      {
        source: '/our-services',
        destination: '/',
        permanent: true,
      },
      {
        source: '/welcome-to-protonest-where-iot-ideas-take-flight',
        destination: '/',
        permanent: true,
      },
      // Blog and Portfolio moved under /resources (like /resources/news). Old links keep working.
      { source: '/blog', destination: '/resources/blog', permanent: true },
      { source: '/blog/:path*', destination: '/resources/blog/:path*', permanent: true },
      { source: '/portfolio', destination: '/resources/portfolio', permanent: true },
      { source: '/portfolio/project/:slug', destination: '/resources/portfolio/:slug', permanent: true },
      { source: '/portfolio/:path*', destination: '/resources/portfolio', permanent: true },
    ];
  },
  // The pages still live in src/app/blog and src/app/portfolio; these serve them at the new
  // addresses. (Redirects above only apply to what the visitor typed, not to these.)
  async rewrites() {
    return [
      { source: '/resources/blog', destination: '/blog' },
      // Everything except /resources/blog/preview/..., the editors' draft preview (a real route that
      // a rewrite would otherwise hide, since rewrites are checked before dynamic routes)
      { source: '/resources/blog/:path((?!preview(?:/|$)).*)', destination: '/blog/:path' },
      { source: '/resources/portfolio', destination: '/portfolio' },
      { source: '/resources/portfolio/:slug', destination: '/portfolio/project/:slug' },
    ];
  },
  images: {
    // Lets next/image load media from a CMS running on localhost during development
    dangerouslyAllowLocalIP: isDev,
    formats: ['image/webp', 'image/avif'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    qualities: [50, 60, 65, 70, 75, 80, 85, 90, 95, 100],
    minimumCacheTTL: 31536000,
    remotePatterns: [
      {
        // Azure Blob Storage: old blog images, and CMS images when they are served straight
        // from Azure (AZURE_STORAGE_PUBLIC_READ in the CMS)
        protocol: 'https',
        hostname: '**.blob.core.windows.net',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'cms.protonest.co',
        port: '',
        pathname: '/api/media/**',
      },
      {
        protocol: 'https',
        hostname: 'cms.dev.protonest.co',
        port: '',
        pathname: '/api/media/**',
      },
      ...(isDev
        ? [{ protocol: 'http' as const, hostname: 'localhost', port: '3001', pathname: '/api/media/**' }]
        : []),
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com',
        port: '',
        pathname: '/**',
      },
    ],
  },
  compress: true,
  poweredByHeader: false,
};

const bundleAnalyzer = createBundleAnalyzer({
  enabled: process.env.ANALYZE === "true",
});

export default bundleAnalyzer(nextConfig);
