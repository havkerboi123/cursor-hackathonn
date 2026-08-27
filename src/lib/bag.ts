import { COMBINED_SHIPPING } from "./products";
import type { Brand, CartItem } from "./types";

export interface BagGroup {
  brand: Brand;
  items: CartItem[];
  shipsFrom: string;
  shipping: number;
}

export interface BagSummary {
  groups: BagGroup[];
  subtotal: number;
  /** what shipping would cost buying from each store separately. */
  separateShipping: number;
  combinedShipping: number;
  saved: number;
  total: number;
}

/** Group the bag by store and work out the one-cart shipping saving. */
export function summariseBag(items: CartItem[]): BagSummary {
  const byBrand = new Map<Brand, CartItem[]>();
  for (const it of items) {
    const list = byBrand.get(it.product.brand) ?? [];
    list.push(it);
    byBrand.set(it.product.brand, list);
  }

  const groups: BagGroup[] = [...byBrand.entries()].map(
    ([brand, groupItems]) => ({
      brand,
      items: groupItems,
      shipsFrom: groupItems[0].product.shipsFrom,
      shipping: groupItems[0].product.shipping,
    }),
  );

  const subtotal = items.reduce((sum, it) => sum + it.product.price, 0);
  const separateShipping = groups.reduce((sum, g) => sum + g.shipping, 0);
  const combinedShipping = items.length ? COMBINED_SHIPPING : 0;
  const saved = Math.max(0, separateShipping - combinedShipping);
  const total = subtotal + combinedShipping;

  return {
    groups,
    subtotal,
    separateShipping,
    combinedShipping,
    saved,
    total,
  };
}
