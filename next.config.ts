import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The Prisma client is patched by the OpenNext adapter so it can run in
  // workerd; keeping it (and its generated copy) out of the Next bundle is
  // what lets that patch apply.
  serverExternalPackages: ["@prisma/client", ".prisma/client"],
};

export default nextConfig;
