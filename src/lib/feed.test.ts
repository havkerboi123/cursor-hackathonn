import { describe, expect, it } from "vitest";
import { buildDeck } from "./feed";
import { DEFAULT_FILTERS } from "./filters";
import { emptyTaste, learn } from "./recommender";
import type { Product } from "./types";

function product(id: string, over: Partial<Product> = {}): Product {
  return {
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
  };
}

const base = {
  filters: DEFAULT_FILTERS,
  taste: emptyTaste(),
  profile: null,
  excludeIds: new Set<string>(),
};

describe("buildDeck", () => {
  const all = [
    product("a", { brand: "Khaadi" }),
    product("b", { brand: "J." }),
    product("c", { brand: "Sapphire" }),
  ];

  it("removes anything in excludeIds", () => {
    const deck = buildDeck({ ...base, all, excludeIds: new Set(["b"]) });
    expect(deck.map((p) => p.id).sort()).toEqual(["a", "c"]);
  });

  it("applies the active filters", () => {
    const deck = buildDeck({
      ...base,
      all,
      filters: { ...DEFAULT_FILTERS, brands: ["J."] },
    });
    expect(deck.map((p) => p.id)).toEqual(["b"]);
  });

  it("puts the best taste match on top", () => {
    const taste = learn(
      emptyTaste(),
      product("x", { brand: "Sapphire" }),
      "like",
    );
    const deck = buildDeck({ ...base, all, taste });
    expect(deck[0].id).toBe("c");
  });

  it("is deterministic — same input, same order", () => {
    const a = buildDeck({ ...base, all });
    const b = buildDeck({ ...base, all });
    expect(a.map((p) => p.id)).toEqual(b.map((p) => p.id));
  });

  it("spreads brands out instead of clustering them", () => {
    const many = [
      product("k1", { brand: "Khaadi" }),
      product("k2", { brand: "Khaadi" }),
      product("k3", { brand: "Khaadi" }),
      product("s1", { brand: "Sapphire" }),
      product("j1", { brand: "J." }),
    ];
    const deck = buildDeck({ ...base, all: many });
    // The first three cards should not all be the same brand.
    const firstThree = new Set(deck.slice(0, 3).map((p) => p.brand));
    expect(firstThree.size).toBeGreaterThan(1);
  });
});
