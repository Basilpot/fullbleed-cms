import type { NextConfig } from "next";

const envHosts = [process.env.NEXT_PUBLIC_IMAGE_DOMAIN, process.env.NEXT_PUBLIC_WEBSITE_DOMAIN]
  .filter((hostname): hostname is string => Boolean(hostname));

const nextConfig: NextConfig = {
  // Client sites may call /api/v1/posts/; a redirect would fail their CORS preflight.
  skipTrailingSlashRedirect: true,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          // Same-origin requests must keep the full Referer: api/workspace.ts reads it.
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "http",
        hostname: "localhost",
        port: "3100",
        pathname: "/api/**",
      },
      {
        protocol: "https",
        hostname: "picsum.photos",
        pathname: "/**",
      },
      ...envHosts.map((hostname) => ({ protocol: "https" as const, hostname, pathname: "/**" })),
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "plus.unsplash.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "growfore.com",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
