import { describe, expect, it } from "vitest";
import {
  affinity,
  emptyTaste,
  features,
  learn,
  priceBand,
  priorScore,
  similarity,
  tasteFromProfile,
  topTags,
  WARMUP_SWIPES,
} from "./recommender";
import type { Product, Profile } from "./types";

function product(over: Partial<Product> = {}): Product {
  return {
    id: "p1",
    name: "Test Kurta",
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

const profile: Profile = {
  name: "Ayesha",
  age: 24,
  gender: "Menswear",
  favBrands: ["Outfitters"],
};

describe("priceBand", () => {
  it("buckets by price", () => {
    expect(priceBand(2999)).toBe("under 3k");
    expect(priceBand(4000)).toBe("3k–6k");
    expect(priceBand(9999)).toBe("6k–10k");
    expect(priceBand(12000)).toBe("10k+");
  });
});

describe("features", () => {
  it("describes a product with brand / category / price-band", () => {
    expect(features(product())).toEqual([
      "brand:Khaadi",
      "category:Kurta",
      "price:3k–6k",
    ]);
  });
});

describe("learn", () => {
  it("does not mutate the input", () => {
    const before = emptyTaste();
    const snapshot = JSON.stringify(before);
    learn(before, product(), "like");
    expect(JSON.stringify(before)).toBe(snapshot);
  });

  it("moves every feature up on a like and down on a pass", () => {
    expect(
      learn(emptyTaste(), product(), "like").weights["brand:Khaadi"],
    ).toBeGreaterThan(0);
    expect(
      learn(emptyTaste(), product(), "pass").weights["brand:Khaadi"],
    ).toBeLessThan(0);
  });

  it("counts every swipe regardless of direction", () => {
    let t = emptyTaste();
    t = learn(t, product(), "like");
    t = learn(t, product(), "pricey");
    expect(t.swipes).toBe(2);
  });

  it("'pricey' (swipe up) hammers the price band but barely touches brand", () => {
    const t = learn(
      emptyTaste(),
      product({ brand: "J.", price: 12000 }),
      "pricey",
    );
    expect(t.weights["price:10k+"]).toBeLessThan(-1);
    expect(Math.abs(t.weights["brand:J."])).toBeLessThan(0.5);
  });

  it("'style' (swipe down) hammers the category but barely touches price", () => {
    const t = learn(
      emptyTaste(),
      product({ category: "Waistcoat", price: 4000 }),
      "style",
    );
    expect(t.weights["category:Waistcoat"]).toBeLessThan(-1);
    expect(Math.abs(t.weights["price:3k–6k"])).toBeLessThan(0.5);
  });

  it("decays older signal so recent swipes weigh more", () => {
    let t = learn(emptyTaste(), product({ brand: "Khaadi" }), "like");
    const early = t.weights["brand:Khaadi"];
    for (let i = 0; i < 5; i++) {
      t = learn(
        t,
        product({ brand: "Sapphire", category: "x", price: 20000 }),
        "like",
      );
    }
    expect(t.weights["brand:Khaadi"]).toBeLessThan(early);
  });
});

describe("similarity", () => {
  it("is zero before anything is learned", () => {
    expect(similarity(emptyTaste(), product())).toBe(0);
  });

  it("is positive for a product like the ones kept, negative for the opposite", () => {
    const liked = learn(emptyTaste(), product({ brand: "Khaadi" }), "like");
    expect(similarity(liked, product({ brand: "Khaadi" }))).toBeGreaterThan(0);

    const passed = learn(emptyTaste(), product({ brand: "Khaadi" }), "pass");
    expect(similarity(passed, product({ brand: "Khaadi" }))).toBeLessThan(0);
  });

  it("never leaves the [-1, 1] range", () => {
    let t = emptyTaste();
    for (let i = 0; i < 20; i++) t = learn(t, product(), "like");
    const s = similarity(t, product());
    expect(s).toBeLessThanOrEqual(1);
    expect(s).toBeGreaterThanOrEqual(-1);
  });
});

describe("priorScore", () => {
  it("rewards stores picked at onboarding", () => {
    expect(priorScore(profile, product({ brand: "Outfitters" }))).toBe(1);
    expect(priorScore(profile, product({ brand: "Khaadi" }))).toBe(0);
    expect(priorScore(null, product())).toBe(0);
  });
});

describe("affinity (cold-start blend)", () => {
  it("runs purely on the onboarding prior before any swipes", () => {
    const fav = affinity(
      emptyTaste(),
      profile,
      product({ brand: "Outfitters" }),
    );
    const other = affinity(emptyTaste(), profile, product({ brand: "Khaadi" }));
    expect(fav).toBeGreaterThan(other);
  });

  it("hands over to the learned score once warmed up", () => {
    let t = emptyTaste();
    for (let i = 0; i < WARMUP_SWIPES; i++) {
      t = learn(t, product({ brand: "Khaadi" }), "like");
    }
    expect(affinity(t, profile, product({ brand: "Khaadi" }))).toBeGreaterThan(
      affinity(t, profile, product({ brand: "Outfitters", category: "x" })),
    );
  });
});

describe("topTags", () => {
  it("names the strongest positive signal per group", () => {
    let t = emptyTaste();
    t = learn(
      t,
      product({ brand: "J.", category: "Kurta", price: 5000 }),
      "like",
    );
    t = learn(
      t,
      product({ brand: "J.", category: "Kurta", price: 5000 }),
      "like",
    );
    expect(topTags(t)).toEqual(["Kurta", "J.", "3k–6k"]);
  });

  it("is empty for a fresh profile", () => {
    expect(topTags(emptyTaste())).toEqual([]);
  });
});

describe("tasteFromProfile", () => {
  it("seeds a head start for each favourite store", () => {
    const t = tasteFromProfile({ ...profile, favBrands: ["Outfitters", "J."] });
    expect(t.weights["brand:Outfitters"]).toBeGreaterThan(0);
    expect(t.weights["brand:J."]).toBeGreaterThan(0);
    expect(t.swipes).toBe(0);
  });
});
