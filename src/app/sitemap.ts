import type { MetadataRoute } from "next";
import { prisma } from "@/lib/db";
import { requestOrigin } from "@/lib/origin";

// Rendered per request: the origin comes from the Host header (env values are
// inlined at build time and would freeze localhost into the sitemap), and the
// product list stays fresh without a rebuild.
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const BASE = await requestOrigin();

  const staticRoutes: MetadataRoute.Sitemap = [
    "/",
    "/shop",
    "/collections",
    "/bundles",
    "/about",
    "/orders",
    "/wishlist",
    "/shipping",
    "/returns",
    "/privacy",
    "/terms",
  ].map((path) => ({
    url: `${BASE}${path}`,
    changeFrequency: "weekly",
    priority: path === "/" ? 1 : 0.7,
  }));

  let productRoutes: MetadataRoute.Sitemap = [];
  try {
    const products = await prisma.product.findMany({
      where: { isActive: true },
      select: { slug: true, updatedAt: true },
    });
    productRoutes = products.map((p) => ({
      url: `${BASE}/product/${p.slug}`,
      lastModified: p.updatedAt,
      changeFrequency: "weekly",
      priority: 0.8,
    }));
  } catch {
    // cold database — ship the static routes rather than failing the sitemap
  }

  return [...staticRoutes, ...productRoutes];
}
