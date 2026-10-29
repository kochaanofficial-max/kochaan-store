/**
 * Curated sets. Kept as a static definition (no Bundle table) so the
 * storefront stays schema-light; the page composes each set from live
 * products and prices it from the current catalogue minus the set discount.
 */
export interface Bundle {
  id: string;
  name: string;
  blurb: string;
  slugs: string[];
  percentOff: number;
}

export const BUNDLES: Bundle[] = [
  {
    id: "oud-duet",
    name: "The Oud Duet",
    blurb: "Our two most requested extraits — one smoky, one opulent — side by side.",
    slugs: ["noir-oud", "royal-oud-intense"],
    percentOff: 10,
  },
  {
    id: "ember-pair",
    name: "The Ember Pair",
    blurb: "Amber warmth with a Taif rose attar for the other wrist. Day to evening.",
    slugs: ["amber-obsidian", "rose-attar-supreme"],
    percentOff: 10,
  },
  {
    id: "full-atelier",
    name: "The Full Atelier",
    blurb: "Every composition the house bottles today, in numbered editions.",
    slugs: ["noir-oud", "royal-oud-intense", "rose-attar-supreme", "amber-obsidian"],
    percentOff: 15,
  },
];

export function bundlePricing(
  subtotalCents: number,
  percentOff: number,
): { priceCents: number; savingsCents: number } {
  const priceCents = Math.round((subtotalCents * (100 - percentOff)) / 100);
  return { priceCents, savingsCents: subtotalCents - priceCents };
}
