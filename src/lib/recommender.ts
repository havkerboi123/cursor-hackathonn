import type { Product, Profile } from "./types";

/**
 * A small content-based recommender that learns from swipes.
 *
 *   1. features()      — turn a product into a sparse feature vector
 *   2. learn()         — fold one swipe into the taste profile (online, decayed)
 *   3. similarity()    — cosine similarity between a product and the profile
 *   4. affinity()      — blend the learned score with the onboarding prior
 *                        while the profile is still "cold"
 *
 * Everything here is pure so it can be unit-tested and reasoned about. The
 * feed ordering (diversity re-ranking) lives in feed.ts.
 */

// ---------------------------------------------------------------------------
// 1. Feature extraction
// ---------------------------------------------------------------------------

export function priceBand(price: number): string {
  if (price < 3000) return "under 3k";
  if (price < 6000) return "3k–6k";
  if (price < 10000) return "6k–10k";
  return "10k+";
}

/** The binary features that describe a product. Add more to enrich the model. */
export function features(p: Product): string[] {
  return [
    `brand:${p.brand}`,
    `category:${p.category}`,
    `price:${priceBand(p.price)}`,
  ];
}

// ---------------------------------------------------------------------------
// 2. The taste profile
// ---------------------------------------------------------------------------

export interface Taste {
  /** Learned affinity per feature. Positive = liked, negative = disliked. */
  weights: Record<string, number>;
  /** How many swipes have shaped this profile — drives the cold-start blend. */
  swipes: number;
}

/**
 * What a swipe direction means:
 *   like   → right  · keep it, the look works
 *   pass   → left   · not for me
 *   pricey → up     · like it, but too expensive
 *   style  → down   · wrong style for me
 *
 * `pricey` and `style` are targeted negatives: they push down the one signal
 * the user objected to and mostly leave the others alone.
 */
export type SwipeKind = "like" | "pass" | "pricey" | "style";

type FeatureGroup = "brand" | "category" | "price";

const SWIPE_DELTAS: Record<SwipeKind, Record<FeatureGroup, number>> = {
  like: { brand: 1, category: 1, price: 1 },
  pass: { brand: -0.6, category: -0.6, price: -0.6 },
  pricey: { brand: -0.1, category: -0.1, price: -1.6 },
  style: { brand: -0.4, category: -1.6, price: -0.1 },
};

/** Signal from an old swipe fades by this factor on every new swipe. */
const RECENCY_DECAY = 0.9;
/** Weights smaller than this are dropped so the vector stays sparse. */
const PRUNE_BELOW = 1e-3;

export function emptyTaste(): Taste {
  return { weights: {}, swipes: 0 };
}

function groupOf(feature: string): FeatureGroup {
  return feature.slice(0, feature.indexOf(":")) as FeatureGroup;
}

/**
 * Fold one swipe into the profile and return a new Taste (never mutates).
 * Every existing weight decays a little first, so recent swipes dominate.
 */
export function learn(taste: Taste, product: Product, kind: SwipeKind): Taste {
  const weights: Record<string, number> = {};
  for (const [feature, weight] of Object.entries(taste.weights)) {
    const decayed = weight * RECENCY_DECAY;
    if (Math.abs(decayed) > PRUNE_BELOW) weights[feature] = decayed;
  }

  const deltas = SWIPE_DELTAS[kind];
  for (const feature of features(product)) {
    weights[feature] = (weights[feature] ?? 0) + deltas[groupOf(feature)];
  }

  return { weights, swipes: taste.swipes + 1 };
}

// ---------------------------------------------------------------------------
// 3. Scoring
// ---------------------------------------------------------------------------

/**
 * Cosine similarity between the product's feature vector (k ones) and the
 * learned weights. Result is in [-1, 1]; 0 when nothing has been learned.
 */
export function similarity(taste: Taste, product: Product): number {
  const feats = features(product);
  const dot = feats.reduce((sum, f) => sum + (taste.weights[f] ?? 0), 0);
  const norm = Math.hypot(...Object.values(taste.weights));
  if (norm === 0) return 0;
  const cosine = dot / (norm * Math.sqrt(feats.length));
  return Math.max(-1, Math.min(1, cosine)); // guard against float drift
}

/** Onboarding prior: 1 if the store was picked at sign-up, else 0. */
export function priorScore(profile: Profile | null, product: Product): number {
  return profile?.favBrands.includes(product.brand) ? 1 : 0;
}

// ---------------------------------------------------------------------------
// 4. Cold-start blend
// ---------------------------------------------------------------------------

/** After this many swipes the feed runs purely on what it has learned. */
export const WARMUP_SWIPES = 10;

/**
 * The number the feed sorts on. Early on it leans on the onboarding picks;
 * as swipes accumulate it hands over to the learned similarity score.
 */
export function affinity(
  taste: Taste,
  profile: Profile | null,
  product: Product,
): number {
  const learned = similarity(taste, product);
  const prior = priorScore(profile, product);
  const trust = Math.min(1, taste.swipes / WARMUP_SWIPES);
  return trust * learned + (1 - trust) * prior;
}

// ---------------------------------------------------------------------------
// Helpers for the UI
// ---------------------------------------------------------------------------

/** Strongest positive feature per group, prefix stripped — "feed tuned to …". */
export function topTags(taste: Taste): string[] {
  const best: Record<string, { value: string; weight: number }> = {};
  for (const [feature, weight] of Object.entries(taste.weights)) {
    if (weight <= 0) continue;
    const [group, value] = splitFeature(feature);
    if (!best[group] || weight > best[group].weight)
      best[group] = { value, weight };
  }
  return ["category", "brand", "price"]
    .map((group) => best[group]?.value)
    .filter((value): value is string => Boolean(value));
}

function splitFeature(feature: string): [string, string] {
  const i = feature.indexOf(":");
  return [feature.slice(0, i), feature.slice(i + 1)];
}

/** Seed the profile from onboarding so the first cards already lean right. */
export function tasteFromProfile(profile: Profile): Taste {
  const weights: Record<string, number> = {};
  for (const brand of profile.favBrands) weights[`brand:${brand}`] = 2;
  return { weights, swipes: 0 };
}
