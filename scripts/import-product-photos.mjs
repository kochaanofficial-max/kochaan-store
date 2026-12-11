/**
 * Import the new bottle photography from "Product images/" into
 * public/products/<slug>.jpg (4:5 portrait, the ratio the cards use).
 *
 * Each source photo shows the bag, the box and the bottle; the crop is
 * attention-based so the bottle stays in frame on every shot.
 *
 *   node scripts/import-product-photos.mjs
 */
import sharp from "sharp";
import { mkdir } from "node:fs/promises";
import path from "node:path";

const SRC = "Product images";

/** source file → product slug (read off the label on each bottle). */
const MAP = {
  "WhatsApp Image 2026-12-11 at 8.52.35 AM (1).jpeg": "pink-dream",
  "WhatsApp Image 2026-12-11 at 8.52.35 AM.jpeg": "velvet-rose",
  "WhatsApp Image 2026-12-11 at 8.52.50 AM (1).jpeg": "silk-oud",
  "WhatsApp Image 2026-12-11 at 8.52.50 AM (2).jpeg": "golden-night",
  "WhatsApp Image 2026-12-11 at 8.52.50 AM.jpeg": "golden-rose",
  "WhatsApp Image 2026-12-11 at 8.52.51 AM (1).jpeg": "noir-intense",
  "WhatsApp Image 2026-12-11 at 8.52.51 AM (2).jpeg": "wild-rose",
  "WhatsApp Image 2026-12-11 at 8.52.51 AM (3).jpeg": "silver-peak",
  "WhatsApp Image 2026-12-11 at 8.52.51 AM.jpeg": "musk-111",
  "WhatsApp Image 2026-12-11 at 8.52.52 AM.jpeg": "wild-passion",
  "WhatsApp Image 2026-12-11 at 8.53.00 AM (1).jpeg": "imperial-1997",
  "WhatsApp Image 2026-12-11 at 8.53.00 AM (2).jpeg": "desert-king",
  "WhatsApp Image 2026-12-11 at 8.53.00 AM.jpeg": "blue-horizon",
  "WhatsApp Image 2026-12-11 at 8.53.01 AM (1).jpeg": "royal-legend",
  "WhatsApp Image 2026-12-11 at 8.53.01 AM (2).jpeg": "green-valley",
  "WhatsApp Image 2026-12-11 at 8.53.01 AM.jpeg": "dark-storm",
  "WhatsApp Image 2026-12-11 at 8.53.02 AM (1).jpeg": "oud-legend",
  "WhatsApp Image 2026-12-11 at 8.53.02 AM (2).jpeg": "golden-vanilla",
  "WhatsApp Image 2026-12-11 at 8.53.02 AM.jpeg": "royal-crown",
};

await mkdir("public/products", { recursive: true });

for (const [file, slug] of Object.entries(MAP)) {
  const out = path.join("public/products", `${slug}.jpg`);
  await sharp(path.join(SRC, file))
    .resize({
      width: 880,
      height: 1100,
      fit: "cover",
      position: sharp.strategy.attention,
    })
    .jpeg({ quality: 86, mozjpeg: true })
    .toFile(out);
  console.log(`${file} → ${out}`);
}

console.log(`\n${Object.keys(MAP).length} photos imported.`);
