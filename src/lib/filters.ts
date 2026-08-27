import type { Brand, Product, Size } from "./types";

export interface Filters {
  brands: Brand[];
  sizes: Size[];
  maxPrice: number;
}

export const PRICE_CEILING = 15000;

export const DEFAULT_FILTERS: Filters = {
  brands: [],
  sizes: [],
  maxPrice: PRICE_CEILING,
};

/** Number of filters the user has actively narrowed by. */
export function activeFilterCount(f: Filters): number {
  return (
    f.brands.length + f.sizes.length + (f.maxPrice < PRICE_CEILING ? 1 : 0)
  );
}

/** Does a product pass the current filter set? */
export function matchesFilters(p: Product, f: Filters): boolean {
  if (f.brands.length && !f.brands.includes(p.brand)) return false;
  if (f.sizes.length && !p.sizes.some((s) => f.sizes.includes(s))) return false;
  if (p.price > f.maxPrice) return false;
  return true;
}
