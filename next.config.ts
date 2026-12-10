import type { NextConfig } from "next";

/**
 * Baseline security headers for every response. The app is server-rendered on
 * Hostinger behind their proxy, so HSTS is safe to send on all hosts (browsers
 * ignore it over plain http).
 */
const securityHeaders = [
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(self)",
  },
  { key: "X-DNS-Prefetch-Control", value: "on" },
  {
    key: "Strict-Transport-Security",
    value: "max-age=31536000; includeSubDomains",
  },
];

const nextConfig: NextConfig = {
  // The Prisma client is patched by the OpenNext adapter so it can run in
  // workerd; keeping it (and its generated copy) out of the Next bundle is
  // what lets that patch apply.
  serverExternalPackages: ["@prisma/client", ".prisma/client"],
  // Do not advertise the framework (and its version) to scanners.
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
