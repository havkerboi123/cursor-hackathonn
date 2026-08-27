import { describe, expect, it } from "vitest";
import {
  activeFilterCount,
  DEFAULT_FILTERS,
  matchesFilters,
  PRICE_CEILING,
} from "./filters";
import type { Product } from "./types";

function product(over: Partial<Product> = {}): Product {
  return {
    id: "p1",
    name: "Test",
    brand: "Khaadi",
    category: "Kurta",
    price: 4000,
    sizes: ["M", "L"],
    image: "",
    link: "",
    colors: ["#000", "#111"],
    shipsFrom: "Karachi",
    shipping: 250,
    ...over,
  };
}

describe("matchesFilters", () => {
  it("passes everything with the default filters", () => {
    expect(matchesFilters(product(), DEFAULT_FILTERS)).toBe(true);
  });

  it("filters by brand", () => {
    const f = { ...DEFAULT_FILTERS, brands: ["Sapphire" as const] };
    expect(matchesFilters(product({ brand: "Sapphire" }), f)).toBe(true);
    expect(matchesFilters(product({ brand: "Khaadi" }), f)).toBe(false);
  });

  it("keeps a product if any of its sizes is selected", () => {
    const f = { ...DEFAULT_FILTERS, sizes: ["L" as const] };
    expect(matchesFilters(product({ sizes: ["S", "L"] }), f)).toBe(true);
    expect(matchesFilters(product({ sizes: ["S", "M"] }), f)).toBe(false);
  });

  it("drops anything above the price cap", () => {
    const f = { ...DEFAULT_FILTERS, maxPrice: 3000 };
    expect(matchesFilters(product({ price: 2999 }), f)).toBe(true);
    expect(matchesFilters(product({ price: 3001 }), f)).toBe(false);
  });
});

describe("activeFilterCount", () => {
  it("is zero for the defaults", () => {
    expect(activeFilterCount(DEFAULT_FILTERS)).toBe(0);
  });

  it("counts brands, sizes and a lowered price cap", () => {
    expect(
      activeFilterCount({
        brands: ["Khaadi", "J."],
        sizes: ["M"],
        maxPrice: PRICE_CEILING - 1000,
      }),
    ).toBe(4);
  });
});
