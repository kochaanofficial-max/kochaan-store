/**
 * Which audience each composition is made for. Kept in code (not the database)
 * so the shop can group the house by For Women / Unisex / For Men without
 * changing any product record.
 */
export const GENDERS = [
  { key: "women", label: "For Women" },
  { key: "unisex", label: "Unisex" },
  { key: "men", label: "For Men" },
] as const;

export type GenderKey = (typeof GENDERS)[number]["key"];

const BY_SLUG: Record<string, GenderKey> = {
  "velvet-rose": "women",
  "pink-dream": "women",

  "golden-rose": "unisex",
  "silk-oud": "unisex",
  "golden-night": "unisex",
  "musk-111": "unisex",
  "noir-intense": "unisex",
  "wild-rose": "unisex",
  "silver-peak": "unisex",
  "wild-passion": "unisex",

  "blue-horizon": "men",
  "imperial-1997": "men",
  "desert-king": "men",
  "dark-storm": "men",
  "royal-legend": "men",
  "green-valley": "men",
  "royal-crown": "men",
  "oud-legend": "men",
  "golden-vanilla": "men",
};

export function genderOf(slug: string): GenderKey | null {
  return BY_SLUG[slug] ?? null;
}

export function genderLabel(key: string): string {
  return GENDERS.find((g) => g.key === key)?.label ?? key;
}

export function slugsFor(key: GenderKey): string[] {
  return Object.entries(BY_SLUG)
    .filter(([, v]) => v === key)
    .map(([slug]) => slug);
}
