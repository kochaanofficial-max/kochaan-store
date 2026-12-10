import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

/**
 * Idempotent, FK-safe seed: everything is upserted rather than deleted, so
 * re-running it never breaks against orders/reviews that already reference
 * products or coupons. Safe on both the local sqlite client and production.
 */
const prisma = new PrismaClient();

const IMG = (slug) => `/products/${slug}.jpg`;

/**
 * The house catalogue — 20 compositions, 100 ml extrait, prices in CAD.
 * Copy, scent profile and base notes come from the brand sheet; the profile
 * doubles as the card subtitle so every surface reads the same.
 */
const products = [
  {
    slug: "imperial-1997",
    name: "Imperial 1997",
    subtitle: "Warm · Smoky · Rich · Sophisticated",
    description:
      "A fragrance of timeless luxury, elegance, and mystery. Imperial 1997 opens the door to a rich, sophisticated world where warm amber meets the deep, smoky character of black tea. Its smooth amber base creates a warm, sensual finish, while smoky black tea adds depth, strength, and unforgettable character. A timeless scent. An unforgettable presence.",
    category: "Extrait",
    concentration: "Extrait de Parfum",
    priceCents: 10000,
    sizeMl: 100,
    stock: 9,
    isFeatured: true,
    isBestSeller: true,
    imageKey: IMG("imperial-1997"),
    notesBase: "Amber & Smoky Black Tea",
    tags: "warm,smoky,rich,sophisticated,amber,black tea",
  },
  {
    slug: "blue-horizon",
    name: "Blue Horizon",
    subtitle: "Fresh · Spicy · Energetic · Sophisticated",
    description:
      "A refreshing fragrance inspired by endless horizons and the freedom of the open sky. Blue Horizon blends invigorating freshness with an elegant spicy touch, creating a perfect balance of energy, confidence, and sophistication. Fresh yet bold, it leaves a captivating impression that lasts. Fresh energy. Bold confidence. Endless horizons.",
    category: "Extrait",
    concentration: "Extrait de Parfum",
    priceCents: 11000,
    sizeMl: 100,
    stock: 18,
    isFeatured: true,
    imageKey: IMG("blue-horizon"),
    notesBase: null,
    tags: "fresh,spicy,energetic,sophisticated",
  },
  {
    slug: "desert-king",
    name: "Desert King",
    subtitle: "Smoky · Oud · Bold · Intense · Luxurious",
    description:
      "A powerful fragrance inspired by the mystery and majesty of the desert. Desert King combines the deep, captivating richness of smoky oud with a bold and commanding character. Intense, luxurious, and unforgettable, this fragrance is made for those who carry confidence and leave a lasting impression. Rule with confidence. Leave a legacy.",
    category: "Oud",
    concentration: "Extrait de Parfum",
    priceCents: 11000,
    sizeMl: 100,
    stock: 12,
    isFeatured: true,
    isBestSeller: true,
    imageKey: IMG("desert-king"),
    notesBase: null,
    tags: "smoky,oud,bold,intense,luxurious",
  },
  {
    slug: "velvet-rose",
    name: "Velvet Rose",
    subtitle: "Floral · Fresh · Soft · Elegant · Romantic",
    description:
      "A beautiful expression of elegance, softness, and femininity. Velvet Rose blends delicate floral notes with a refreshing touch, creating a graceful and captivating fragrance. Fresh, romantic, and effortlessly luxurious, it leaves a beautiful impression wherever you go. Elegance in every bloom.",
    category: "Rose",
    concentration: "Extrait de Parfum",
    priceCents: 10000,
    sizeMl: 100,
    stock: 20,
    isFeatured: true,
    imageKey: IMG("velvet-rose"),
    notesBase: null,
    tags: "floral,fresh,soft,elegant,romantic",
  },
  {
    slug: "golden-rose",
    name: "Golden Rose",
    subtitle: "Amber · Floral · Warm · Elegant · Unisex",
    description:
      "A luxurious unisex fragrance where the warmth of amber meets the beauty of elegant floral notes. Golden Rose creates a beautiful balance of warmth, softness, and sophistication. Rich yet refreshing, this captivating scent is designed for those who appreciate timeless elegance and effortless luxury. Where warmth meets elegance.",
    category: "Rose",
    concentration: "Extrait de Parfum",
    priceCents: 12000,
    sizeMl: 100,
    stock: 15,
    imageKey: IMG("golden-rose"),
    notesBase: null,
    tags: "amber,floral,warm,elegant,unisex",
  },
  {
    slug: "dark-storm",
    name: "Dark Storm",
    subtitle: "Warm · Electrifying · Bold · Intense · Mysterious",
    description:
      "A bold and captivating fragrance inspired by the power of a storm. Dark Storm combines deep warmth with an electrifying character, creating an intense and magnetic scent. Mysterious, powerful, and unforgettable, it is made for those who dare to stand out. Feel the power. Own the moment.",
    category: "Extrait",
    concentration: "Extrait de Parfum",
    priceCents: 10000,
    sizeMl: 100,
    stock: 14,
    imageKey: IMG("dark-storm"),
    notesBase: null,
    tags: "warm,electrifying,bold,intense,mysterious",
  },
  {
    slug: "silk-oud",
    name: "Silk Oud",
    subtitle: "Bergamot · Laotian Oud · Guaiac Wood · Woody · Smoky",
    description:
      "An elegant blend of freshness, luxury, and woody sophistication. Silk Oud opens with the bright, refreshing touch of bergamot, followed by the rich, distinctive character of Laotian oud. Guaiac wood adds a smooth, smoky depth, creating a beautifully balanced fragrance that feels both refined and powerful. Smooth elegance. Deep character. Timeless luxury.",
    category: "Oud",
    concentration: "Extrait de Parfum",
    priceCents: 9000,
    sizeMl: 100,
    stock: 10,
    isFeatured: true,
    imageKey: IMG("silk-oud"),
    notesBase: "Laotian Oud & Guaiac Wood",
    tags: "bergamot,laotian oud,guaiac wood,woody,smoky",
  },
  {
    slug: "golden-night",
    name: "Golden Night",
    subtitle: "Amber · Woody · Warm · Smooth · Unisex",
    description:
      "A captivating unisex fragrance that celebrates warmth, depth, and timeless elegance. Golden Night blends rich amber with sophisticated woody notes, creating a smooth, sensual, and beautifully balanced scent. Mysterious yet inviting, it is perfect for those who appreciate luxury and effortless sophistication. A touch of gold. A night to remember.",
    category: "Extrait",
    concentration: "Extrait de Parfum",
    priceCents: 11000,
    sizeMl: 100,
    stock: 16,
    isFeatured: true,
    imageKey: IMG("golden-night"),
    notesBase: null,
    tags: "amber,woody,warm,smooth,unisex",
  },
  {
    slug: "musk-111",
    name: "Musk 111",
    subtitle: "Clean · Musky · Sweet · Soft · Fresh",
    description:
      "A beautifully balanced fragrance that captures the essence of pure elegance. Musk 111 combines clean, soft musk with a delicate sweetness, creating a fresh, comforting, and addictive scent. Smooth and effortlessly sophisticated, it is perfect for everyday wear and every occasion. Pure freshness. Endless attraction.",
    category: "Attar",
    concentration: "Extrait de Parfum",
    priceCents: 8000,
    sizeMl: 100,
    stock: 25,
    imageKey: IMG("musk-111"),
    notesBase: null,
    tags: "clean,musky,sweet,soft,fresh",
  },
  {
    slug: "noir-intense",
    name: "Noir Intense",
    subtitle: "Fresh · Woody · Black Tea · Refined · Unisex",
    description:
      "A sophisticated unisex fragrance that blends refreshing freshness with deep woody elegance. Noir Intense opens with a clean, invigorating character before revealing a rich black tea finish that adds mystery, depth, and refinement. Smooth, distinctive, and effortlessly luxurious, it is a fragrance that leaves a lasting impression. Fresh beginnings. Dark elegance.",
    category: "Extrait",
    concentration: "Extrait de Parfum",
    priceCents: 8000,
    sizeMl: 100,
    stock: 11,
    isBestSeller: true,
    imageKey: IMG("noir-intense"),
    notesBase: "Black Tea",
    tags: "fresh,woody,black tea,refined,unisex",
  },
  {
    slug: "wild-rose",
    name: "Wild Rose",
    subtitle: "Spicy · Musky · Warm · Bold · Unisex",
    description:
      "A captivating unisex fragrance that blends intriguing spicy notes with the sensual warmth of musk. Wild Rose creates a bold yet elegant scent, balancing intensity with smooth sophistication. Mysterious, distinctive, and effortlessly attractive, it is made for those who love to stand out. Unleash your bold side.",
    category: "Rose",
    concentration: "Extrait de Parfum",
    priceCents: 8000,
    sizeMl: 100,
    stock: 22,
    imageKey: IMG("wild-rose"),
    notesBase: "Musk",
    tags: "spicy,musky,warm,bold,unisex",
  },
  {
    slug: "royal-legend",
    name: "Royal Legend",
    subtitle: "Spicy · Woody · Warm · Intense · Sophisticated",
    description:
      "A powerful fragrance crafted for those who appreciate boldness and timeless luxury. Royal Legend combines rich spicy accords with deep woody notes, creating an intense, elegant, and commanding scent. Sophisticated yet daring, this fragrance leaves a memorable impression of confidence and distinction. Born to stand out. Made to be legendary.",
    category: "Oud",
    concentration: "Extrait de Parfum",
    priceCents: 12000,
    sizeMl: 100,
    stock: 6,
    isFeatured: true,
    isBestSeller: true,
    imageKey: IMG("royal-legend"),
    notesBase: null,
    tags: "spicy,woody,warm,intense,sophisticated",
  },
  {
    slug: "green-valley",
    name: "Green Valley",
    subtitle: "Cool Air · Crisp Green Grass · Fresh · Green · Refreshing",
    description:
      "A refreshing fragrance inspired by the beauty of nature and the freshness of open green landscapes. Green Valley captures the feeling of cool, crisp air blended with the clean, vibrant scent of freshly cut green grass. Light, refreshing, and uplifting, it brings a breath of nature to every moment. Breathe in nature. Feel the freshness.",
    category: "Extrait",
    concentration: "Extrait de Parfum",
    priceCents: 12000,
    sizeMl: 100,
    stock: 19,
    imageKey: IMG("green-valley"),
    notesBase: "Crisp Green Grass",
    tags: "cool air,crisp green grass,fresh,green,refreshing",
  },
  {
    slug: "silver-peak",
    name: "Silver Peak",
    subtitle: "Sandalwood · Dry Musk · Cool Green Tea · Woody · Fresh",
    description:
      "A refined fragrance inspired by the cool elegance of mountain air. Silver Peak blends the creamy warmth of sandalwood with dry, sophisticated musk and the refreshing character of cool green tea. Smooth, clean, and effortlessly elegant, this fragrance creates a calm yet unforgettable presence. Pure sophistication. Cool elegance.",
    category: "Extrait",
    concentration: "Extrait de Parfum",
    priceCents: 12000,
    sizeMl: 100,
    stock: 13,
    imageKey: IMG("silver-peak"),
    notesBase: "Sandalwood, Dry Musk & Cool Green Tea",
    tags: "sandalwood,dry musk,cool green tea,woody,fresh",
  },
  {
    slug: "royal-crown",
    name: "Royal Crown",
    subtitle: "Woody · Spicy · Sweet · Warm · Unisex",
    description:
      "A luxurious unisex fragrance that embodies power, elegance, and royal sophistication. Royal Crown blends rich woody notes with captivating spices and a touch of sweetness, creating a perfectly balanced scent that is both bold and smooth. Warm, distinctive, and unforgettable, it is made for those who carry themselves with confidence and class. Wear the crown. Own the moment.",
    category: "Oud",
    concentration: "Extrait de Parfum",
    priceCents: 12000,
    sizeMl: 100,
    stock: 8,
    imageKey: IMG("royal-crown"),
    notesBase: null,
    tags: "woody,spicy,sweet,warm,unisex",
  },
  {
    slug: "pink-dream",
    name: "Pink Dream",
    subtitle: "Rich Rose · Soft · Musky · Woody · Elegant",
    description:
      "A dreamy and elegant fragrance that captures the beauty of romance and softness. Pink Dream reveals a rich, captivating rose heart, surrounded by a delicate blend of softness and warmth. Its smooth, musky woody base creates a comforting and sophisticated finish, leaving a graceful and unforgettable impression. A touch of romance. A dream of elegance.",
    category: "Rose",
    concentration: "Extrait de Parfum",
    priceCents: 12000,
    sizeMl: 100,
    stock: 24,
    imageKey: IMG("pink-dream"),
    notesBase: "Musky Woody",
    tags: "rich rose,soft,musky,woody,elegant",
  },
  {
    slug: "oud-legend",
    name: "Oud Legend",
    subtitle: "Spicy Saffron · Sweet Praline · Rich Leather · Warm · Intense",
    description:
      "A bold and luxurious fragrance that tells a story of power, richness, and timeless elegance. Oud Legend opens with the warm, exotic spice of saffron, followed by the irresistible sweetness of praline. Rich leather adds depth and a sophisticated edge, creating an intense and unforgettable fragrance for those who appreciate true luxury. A fragrance worthy of a legend.",
    category: "Oud",
    concentration: "Extrait de Parfum",
    priceCents: 12000,
    sizeMl: 100,
    stock: 7,
    isBestSeller: true,
    imageKey: IMG("oud-legend"),
    notesBase: "Rich Leather",
    tags: "spicy saffron,sweet praline,rich leather,warm,intense",
  },
  {
    slug: "golden-vanilla",
    name: "Golden Vanilla",
    subtitle: "Bright Citrus · Warm Spices · Woody · Fresh · Sophisticated",
    description:
      "A radiant and sophisticated fragrance that blends sparkling citrus with the warmth of aromatic spices and rich woody notes. Golden Vanilla creates a beautiful balance of freshness, warmth, and depth. Smooth, inviting, and effortlessly luxurious, this fragrance leaves a golden impression wherever you go. A golden touch of warmth and elegance.",
    category: "Extrait",
    concentration: "Extrait de Parfum",
    priceCents: 12000,
    sizeMl: 100,
    stock: 17,
    isBestSeller: true,
    imageKey: IMG("golden-vanilla"),
    notesBase: null,
    tags: "bright citrus,warm spices,woody,fresh,sophisticated",
  },
  {
    slug: "silver-stallion",
    name: "Silver Stallion",
    subtitle: "Sweet · Woody · Amber · Warm · Sophisticated",
    description:
      "A powerful yet sophisticated fragrance that captures the perfect balance of sweetness, warmth, and woody elegance. Silver Stallion blends smooth amber with rich woody accords and a touch of sweetness, creating a captivating and refined scent. Bold, confident, and unforgettable, it is made for those who leave a lasting impression. Strength in every note. Elegance in every moment.",
    category: "Extrait",
    concentration: "Extrait de Parfum",
    priceCents: 12000,
    sizeMl: 100,
    stock: 12,
    imageKey: IMG("silver-stallion"),
    notesBase: "Amber",
    tags: "sweet,woody,amber,warm,sophisticated",
  },
  {
    slug: "wild-passion",
    name: "Wild Passion",
    subtitle: "Woody · Fruity · Bold · Fresh · Unisex",
    description:
      "A daring unisex fragrance that brings together vibrant fruity notes and rich woody accords. Wild Passion creates an exciting contrast of juicy freshness and deep, warm sophistication. Bold, energetic, and irresistibly captivating, this fragrance is made for those who embrace their individuality and are not afraid to stand out. Dare to be different. Live with passion.",
    category: "Rose",
    concentration: "Extrait de Parfum",
    priceCents: 12000,
    sizeMl: 100,
    stock: 21,
    imageKey: IMG("wild-passion"),
    notesBase: "Warm Woods",
    tags: "woody,fruity,bold,fresh,unisex",
  },
];

/**
 * Bottles from the first demo seed. Hidden, never deleted, so old order lines
 * and reviews keep a valid product row.
 */
const RETIRED_SLUGS = [
  "noir-oud",
  "royal-oud-intense",
  "rose-attar-supreme",
  "amber-obsidian",
];

const reviews = [
  { slug: "imperial-1997", author: "Irfan M.", rating: 5, title: "Extraordinary depth", body: "Wore it to a wedding and was asked twice what I had on. The amber and black tea are warm and smoky, never harsh." },
  { slug: "imperial-1997", author: "Sana R.", rating: 5, title: "Signature material", body: "My husband and I now fight over the bottle. Longevity is 12+ hours on skin." },
  { slug: "desert-king", author: "Daniyal K.", rating: 5, title: "Commanding", body: "Rich smoky oud with a dry edge. One spray is plenty for the evening." },
  { slug: "velvet-rose", author: "Zoya A.", rating: 5, title: "Soft and expensive", body: "Fresh rose that stays close to the skin. Compliments every time." },
];

const coupons = [
  { code: "KOCHAAN10", percentOff: 10, minSubtotalCents: 0, maxRedemptions: null },
  { code: "WELCOME15", percentOff: 15, minSubtotalCents: 10000 },
  { code: "EID20", percentOff: 20, minSubtotalCents: 20000 },
];

const adminEmail = (process.env.ADMIN_EMAIL ?? "kochaan.admin@example.com").toLowerCase();
const adminPassword = process.env.ADMIN_PASSWORD ?? "KochaanAdmin123@";

// ── products (upsert keeps reviews / order lines intact)
for (const p of products) {
  await prisma.product.upsert({
    where: { slug: p.slug },
    update: { ...p },
    create: { ...p },
  });
}
console.log(`Upserted ${products.length} products (imageKey wired).`);

await prisma.product.updateMany({
  where: { slug: { in: RETIRED_SLUGS } },
  data: { isActive: false },
});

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
  // Only a re-seed that carries ADMIN_PASSWORD overwrites the password, so a
  // password changed in production is never reset by a plain `npm run db:seed`.
  update: process.env.ADMIN_PASSWORD
    ? { role: "ADMIN", passwordHash } 
    : { role: "ADMIN" },
  create: { email: adminEmail, name: "KOCHAAN Admin", role: "ADMIN", passwordHash },
});
if (!admin.passwordHash) {
  await prisma.user.update({ where: { id: admin.id }, data: { passwordHash } });
}

console.log(
  `Seeded ${products.length} products, ${reviews.length} reviews, ${coupons.length} coupons.\n` +
    `Admin: ${adminEmail} (password: ${process.env.ADMIN_PASSWORD ? "from ADMIN_PASSWORD" : "seed default — change it with scripts/set-admin-password.mjs"})`,
);

await prisma.$disconnect();
