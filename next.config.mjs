/**
 * Plain .mjs config on purpose.
 *
 * Hostinger wraps the Next config in a generated TypeScript file that imports
 * ours. On their build host the native SWC binary needs a newer glibc, so the
 * TypeScript config loader falls back and fails ("Failed to load next.config").
 * A JavaScript config needs no transpiling, so the build gets past that step.
 *
 * Keep this file free of TypeScript syntax (no `import type`, no annotations).
 */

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

/** @type {import("next").NextConfig} */
const nextConfig = {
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
