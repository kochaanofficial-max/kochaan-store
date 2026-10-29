/**
 * One-time asset pipeline for the attached brand files.
 * Re-run after `node scripts/process-assets.mjs` if the source photos change.
 *
 * Sources (update these paths if the artwork is re-exported):
 *   C:/Users/Dell/Downloads/kochaan.png                  — full lockup (K + wordmark, black bg)
 *   C:/Users/Dell/Downloads/WhatsApp Unknown 2026-10-23 at 11.53.42 PM/1 (2).jpeg — black packaging photo
 *   C:/Users/Dell/Downloads/WhatsApp Unknown 2026-10-23 at 11.53.42 PM/1 (1).jpeg — cream packaging photo
 *
 * Outputs:
 *   public/kochaan-logo.png            web-sized full lockup (replaces the old 640×640 file)
 *   public/kochaan-mark.png            K-only crop used by the navbar/sidebar logo
 *   src/app/icon.png                   square K favicon
 *   public/og-image.png                1200×630 social card
 *   public/products/kochaan-black.jpg  product photo (black packaging)
 *   public/products/kochaan-cream.jpg  product photo (cream packaging)
 */
import sharp from "sharp";
import { mkdir } from "node:fs/promises";

const SRC = {
  logo: "C:/Users/Dell/Downloads/kochaan.png",
  photoBlack:
    "C:/Users/Dell/Downloads/WhatsApp Unknown 2026-10-23 at 11.53.42 PM/1 (2).jpeg",
  photoCream:
    "C:/Users/Dell/Downloads/WhatsApp Unknown 2026-10-23 at 11.53.42 PM/1 (1).jpeg",
};

// K-only region inside the 2448×1632 lockup (leaves + monogram, wordmark excluded).
const MARK = { left: 680, top: 240, width: 1140, height: 980 };

await mkdir("public/products", { recursive: true });

// 1. Full lockup, web-sized.
await sharp(SRC.logo)
  .resize({ width: 1400 })
  .png({ compressionLevel: 9 })
  .toFile("public/kochaan-logo.png");

// 2. K mark only.
await sharp(SRC.logo).extract(MARK).png({ compressionLevel: 9 }).toFile("public/kochaan-mark.png");

// 3. Favicon: fit the mark on a 512×512 black canvas.
const markPng = await sharp("public/kochaan-mark.png")
  .resize({ width: 460, height: 460, fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 1 } })
  .png()
  .toBuffer();
await sharp({
  create: { width: 512, height: 512, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 1 } },
})
  .composite([{ input: markPng, gravity: "center" }])
  .png()
  .toFile("src/app/icon.png");

// 4. Social/OG card.
const full = await sharp("public/kochaan-logo.png").resize({ width: 800 }).png().toBuffer();
await sharp({
  create: { width: 1200, height: 630, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 1 } },
})
  .composite([{ input: full, gravity: "center" }])
  .png()
  .toFile("public/og-image.png");

// 5. Product photography.
await sharp(SRC.photoBlack)
  .resize({ width: 1200, withoutEnlargement: true })
  .jpeg({ quality: 86, mozjpeg: true })
  .toFile("public/products/kochaan-black.jpg");
await sharp(SRC.photoCream)
  .resize({ width: 1200, withoutEnlargement: true })
  .jpeg({ quality: 86, mozjpeg: true })
  .toFile("public/products/kochaan-cream.jpg");

console.log("assets → logo, mark, icon, og-image, 2 product photos");
