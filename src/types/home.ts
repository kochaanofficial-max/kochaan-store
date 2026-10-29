import type { Product } from "@prisma/client";

/** Serializable product slice passed from server pages to the product card. */
export type HomeProduct = Pick<
  Product,
  | "id"
  | "slug"
  | "name"
  | "subtitle"
  | "category"
  | "sizeMl"
  | "priceCents"
  | "compareAtCents"
  | "stock"
  | "imageKey"
>;
