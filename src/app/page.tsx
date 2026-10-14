import { prisma } from "@/lib/db";
import { HeroStory } from "@/components/home/HeroStory";
import { Marquee } from "@/components/home/Marquee";
import { NotesSection } from "@/components/home/NotesSection";
import { SignatureFour, type HomeProduct } from "@/components/home/ProductTilt";
import { Stats } from "@/components/home/Stats";
import { CtaSection } from "@/components/home/CtaSection";

export default async function Home() {
  const featured = await prisma.product.findMany({
    where: { isFeatured: true, isActive: true },
    take: 4,
    orderBy: { priceCents: "desc" },
  });

  // serialize only what the client sections need
  const products: HomeProduct[] = featured.map((p) => ({
    id: p.id,
    slug: p.slug,
    name: p.name,
    subtitle: p.subtitle,
    category: p.category,
    sizeMl: p.sizeMl,
    priceCents: p.priceCents,
    stock: p.stock,
  }));

  return (
    <main>
      {/* Apple-style scroll story: WebGL ember shader + scroll-driven 3D bottle */}
      <HeroStory />
      <Marquee />
      <NotesSection />
      <SignatureFour products={products} />
      <Stats />
      <CtaSection />
    </main>
  );
}
