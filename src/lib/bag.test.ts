import { describe, expect, it } from "vitest";
import { summariseBag } from "./bag";
import { COMBINED_SHIPPING } from "./products";
import type { CartItem, Product } from "./types";

function item(id: string, over: Partial<Product> = {}): CartItem {
  return {
    size: "M",
    product: {
      id,
      name: id,
      brand: "Khaadi",
      category: "Kurta",
      price: 4000,
      sizes: ["M"],
      image: "",
      link: "",
      colors: ["#000", "#111"],
      shipsFrom: "Karachi",
      shipping: 250,
      ...over,
    },
  };
}

describe("summariseBag", () => {
  it("returns zeroed totals for an empty bag", () => {
    const s = summariseBag([]);
    expect(s.total).toBe(0);
    expect(s.combinedShipping).toBe(0);
    expect(s.groups).toHaveLength(0);
  });

  it("groups items by store", () => {
    const s = summariseBag([
      item("a", { brand: "Khaadi" }),
      item("b", { brand: "Khaadi" }),
      item("c", { brand: "J." }),
    ]);
    expect(s.groups).toHaveLength(2);
    expect(s.groups.find((g) => g.brand === "Khaadi")?.items).toHaveLength(2);
  });

  it("charges shipping once regardless of store count", () => {
    const s = summariseBag([
      item("a", { brand: "Khaadi", price: 1000, shipping: 250 }),
      item("b", { brand: "J.", price: 2000, shipping: 200 }),
      item("c", { brand: "Sapphire", price: 3000, shipping: 250 }),
    ]);
    expect(s.subtotal).toBe(6000);
    expect(s.separateShipping).toBe(700);
    expect(s.combinedShipping).toBe(COMBINED_SHIPPING);
    expect(s.saved).toBe(700 - COMBINED_SHIPPING);
    expect(s.total).toBe(6000 + COMBINED_SHIPPING);
  });

  it("never reports a negative saving", () => {
    const s = summariseBag([item("a", { shipping: 100 })]);
    expect(s.saved).toBe(0);
  });
});
