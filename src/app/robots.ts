import type { MetadataRoute } from "next";
import { requestOrigin } from "@/lib/origin";

// Rendered per request so the sitemap URL carries the deployed origin instead
// of whatever http://localhost:3000 the build ran with.
export const dynamic = "force-dynamic";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const BASE = await requestOrigin();
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/api/", "/checkout", "/account"],
      },
    ],
    sitemap: `${BASE}/sitemap.xml`,
  };
}
