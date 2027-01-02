import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  trailingSlash: true,
  poweredByHeader: false,
  experimental: {
    // Keep explicitly full-prefetched public navbar tabs instant (0ms) for 3 minutes,
    // while keeping dynamic/private routes (auth, AI, mypage) fresh on every visit.
    staleTimes: {
      dynamic: 0,
      static: 180,
    },
  },
  async headers() {
    const securityHeaders = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "X-Frame-Options", value: "SAMEORIGIN" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
    ];
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
      ...[
        "/brand/k-unirank.png",
        "/brand/k-unirank.svg",
        "/og-k-unirank.png",
        "/apple-touch-icon.png",
        "/llms.txt",
        "/university/logos/:file",
        "/static/university/logos/:file",
      ].map((source) => ({
        source,
        headers: [{ key: "Cache-Control", value: "public, max-age=86400" }],
      })),
    ];
  },
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.k-unirank.com" }],
        destination: "https://k-unirank.com/:path*",
        permanent: true,
      },
      { source: "/admissions", destination: "/", permanent: true },
      { source: "/ranking/overall", destination: "/ranking/", permanent: true },
      { source: "/vs/overall", destination: "/vs/", permanent: true },
      { source: "/favorites", destination: "/mypage/", permanent: false },
      { source: "/accounts/login", destination: "/login/", permanent: false },
      { source: "/accounts/me", destination: "/mypage/", permanent: false },
    ];
  },
};

export default nextConfig;
