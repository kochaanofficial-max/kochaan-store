import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

/**
 * Idempotent, FK-safe seed: everything is upserted rather than deleted, so
 * re-running it never breaks against orders/reviews that already reference
 * products or coupons. Safe on both the local sqlite client and production.
 */
const prisma = new PrismaClient();

const CREAM = "/products/kochaan-cream.jpg";
const BLACK = "/products/kochaan-black.jpg";

const products = [
  {
    slug: "noir-oud",
    name: "Noir Oud",
    subtitle: "Smoky Woody Amber",
    description:
      "A commanding extrait built around rare Laotian oud. Smoky birch tar and saffron open onto a heart of damask rose, settling into amber, leather and a whisper of vanilla. Hand-filled in numbered editions.",
    category: "Oud",
    concentration: "Extrait de Parfum",
    priceCents: 28900,
    sizeMl: 100,
    stock: 14,
    isFeatured: true,
    imageKey: BLACK,
    notesTop: "Saffron, Birch Tar, Pink Pepper",
    notesHeart: "Damask Rose, Papyrus",
    notesBase: "Laotian Oud, Amber, Leather, Vanilla",
    tags: "smoky,woody,amber,oud",
  },
  {
    slug: "royal-oud-intense",
    name: "Royal Oud Intense",
    subtitle: "Animalic Oud",
    description:
      "Our most opulent composition. Cambodian oud with civet-soft warmth, dark honey and toasted cedar. For evenings that require an entrance.",
    category: "Oud",
    concentration: "Extrait de Parfum",
    priceCents: 42500,
    sizeMl: 100,
    stock: 6,
    isFeatured: true,
    imageKey: BLACK,
    notesTop: "Dark Honey, Nutmeg",
    notesHeart: "Cambodian Oud, Cedarwood",
    notesBase: "Civet, Ambergris, Sandalwood",
    tags: "oud,animalic,rich",
  },
  {
    slug: "rose-attar-supreme",
    name: "Rose Attar Supreme",
    subtitle: "Rose Saffron",
    description:
      "Taif rose distilled the traditional way, blended with saffron and a drop of oud. Traditional attar craftsmanship in a modern flacon.",
    category: "Attar",
    concentration: "Attar Concentrate",
    priceCents: 19500,
    sizeMl: 50,
    stock: 20,
    isFeatured: true,
    imageKey: CREAM,
    notesTop: "Taif Rose, Saffron",
    notesHeart: "Rose Absolute",
    notesBase: "Oud Chips, Musk",
    tags: "rose,attar,traditional",
  },
  {
    slug: "amber-obsidian",
    name: "Amber Obsidian",
    subtitle: "Amber Vanilla",
    description:
      "Warm amber resin with Madagascan vanilla and a vein of smoked papyrus. The signature ember glow, bottled.",
    category: "Extrait",
    concentration: "Eau de Parfum Intense",
    priceCents: 21500,
    sizeMl: 100,
    stock: 11,
    isFeatured: true,
    imageKey: CREAM,
    notesTop: "Smoked Papyrus, Bergamot",
    notesHeart: "Amber Resin, Tonka",
    notesBase: "Madagascan Vanilla, Benzoin",
    tags: "amber,vanilla,warm",
  },
];

const reviews = [
  { slug: "noir-oud", author: "Irfan M.", rating: 5, title: "Extraordinary depth", body: "Wore it to a wedding and was asked twice what I had on. The oud is real oud — smoky, patient, never harsh." },
  { slug: "noir-oud", author: "Sana R.", rating: 5, title: "Signature material", body: "My husband and I now fight over the bottle. Longevity is 12+ hours on skin." },
  { slug: "royal-oud-intense", author: "Daniyal K.", rating: 4, title: "Opulent but polite", body: "Richer than Noir Oud, more animalic. One spray is plenty." },
  { slug: "amber-obsidian", author: "Zoya A.", rating: 5, title: "Cosy and expensive", body: "Smells like a private library with a fireplace. Compliments every time." },
];

const coupons = [
  { code: "KOCHAAN10", percentOff: 10, minSubtotalCents: 0, maxRedemptions: null },
  { code: "WELCOME15", percentOff: 15, minSubtotalCents: 10000 },
  { code: "EID20", percentOff: 20, minSubtotalCents: 20000 },
];

const adminEmail = (process.env.ADMIN_EMAIL ?? "kochaan.admin@example.com").toLowerCase();
const adminPassword = process.env.ADMIN_PASSWORD ?? "KochaanAdmin!2025";

// ── products (upsert keeps reviews / order lines intact)
for (const p of products) {
  await prisma.product.upsert({
    where: { slug: p.slug },
    update: { ...p },
    create: { ...p },
  });
}
console.log(`Upserted ${products.length} products (imageKey wired).`);

const bySlug = Object.fromEntries(
  (await prisma.product.findMany({ select: { id: true, slug: true } })).map((p) => [p.slug, p.id]),
);

// ── demo reviews: replace only the anonymous seeded ones, never user reviews
await prisma.review.deleteMany({
  where: { productId: { in: Object.values(bySlug) }, userId: null },
});
await prisma.review.createMany({
  data: reviews.map((r) => ({
    productId: bySlug[r.slug],
    author: r.author,
    rating: r.rating,
    title: r.title,
    body: r.body,
  })),
});

// ── coupons (upsert so existing orders keep their relation)
for (const c of coupons) {
  await prisma.coupon.upsert({
    where: { code: c.code },
    update: { percentOff: c.percentOff, minSubtotalCents: c.minSubtotalCents },
    create: { ...c, isActive: true },
  });
}

// ── staff account for /admin
const passwordHash = await bcrypt.hash(adminPassword, 12);
const admin = await prisma.user.upsert({
  where: { email: adminEmail },
  update: { role: "ADMIN" },
  create: { email: adminEmail, name: "KOCHAAN Admin", role: "ADMIN", passwordHash },
});
if (!admin.passwordHash) {
  await prisma.user.update({ where: { id: admin.id }, data: { passwordHash } });
}

console.log(
  `Seeded ${products.length} products, ${reviews.length} reviews, ${coupons.length} coupons.\n` +
    `Admin: ${adminEmail} (password: ${process.env.ADMIN_PASSWORD ? "from ADMIN_PASSWORD" : adminPassword})`,
);

await prisma.$disconnect();
