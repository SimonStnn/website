import type { NextConfig } from "next";
import bundleAnalyzer from "@next/bundle-analyzer";

// Import site configuration for URL parsing
import { siteConfig } from "./lib/config";

// Extract domain from site URL
const siteUrlDomain = new URL(siteConfig.url).hostname;

// Common domains for images
const commonDomains = [
  "github.githubassets.com",
  "github.com",
  "colorsplash.vercel.app",
  "flagcdn.com",
];
const domains = ["localhost", siteUrlDomain, ...commonDomains];

const nextConfig: NextConfig = {
  outputFileTracingExcludes: {
    "*": ["public/**"],
  },
  // The banner route reads these at request time, so keep them in the server trace.
  outputFileTracingIncludes: {
    "/api/github-banner.svg": [
      "./public/fonts/domine-latin.woff2",
      "./public/images/github-banner-portrait.webp",
    ],
  },
  images: {
    remotePatterns: domains.map((domain) => ({
      protocol: "https",
      hostname: domain,
      port: "",
      pathname: "/**",
    })),
  },
  // For Docker deployment - creates a standalone build
  output: "standalone",
  poweredByHeader: false,
  async headers() {
    // No Content-Security-Policy here on purpose: GTM/GA/Vercel and inline scripts need a
    // dedicated policy. Routes that set their own CSP (e.g. /api/github-banner.svg) keep it.
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
  // async redirects() {
  //   return [
  //     {
  //       source: "/resume",
  //       destination: "/download/resume.pdf",
  //       permanent: true,
  //     },
  //   ];
  // },
};

const withBundleAnalyzer = bundleAnalyzer({
  enabled: process.env.ANALYZE === "true",
});

export default withBundleAnalyzer(nextConfig);
