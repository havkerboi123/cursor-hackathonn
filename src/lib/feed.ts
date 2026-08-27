import { matchesFilters, type Filters } from "./filters";
import { affinity, features, type Taste } from "./recommender";
import type { Product, Profile } from "./types";

export interface BuildDeckInput {
  all: Product[];
  filters: Filters;
  taste: Taste;
  profile: Profile | null;
  /** ids already in the bag or skipped — never shown again. */
  excludeIds: ReadonlySet<string>;
}

/** How strongly to trade raw affinity for variety. 0 = pure ranking. */
const DIVERSITY_WEIGHT = 0.35;
/** How many already-placed cards the diversity check looks back over. */
const LOOKBACK = 3;

/**
 * The curated feed. Two stages:
 *
 *   1. keep only what passes the filters and hasn't been handled yet;
 *   2. greedily place cards by "affinity − redundancy" (a small Maximal
 *      Marginal Relevance re-rank) so the top of the deck matches the user's
 *      taste without showing the same brand five times in a row.
 *
 * Deterministic: a tiny id-derived jitter breaks ties, so the deck never
 * reshuffles under the user between renders.
 */
export function buildDeck({
  all,
  filters,
  taste,
  profile,
  excludeIds,
}: BuildDeckInput): Product[] {
  const pool = all
    .filter((p) => !excludeIds.has(p.id) && matchesFilters(p, filters))
    .map((p) => ({
      product: p,
      score: affinity(taste, profile, p) + jitter(p.id),
      feats: new Set(features(p)),
    }));

  const ordered: Product[] = [];
  while (pool.length > 0) {
    let bestIndex = 0;
    let bestValue = -Infinity;

    for (let i = 0; i < pool.length; i++) {
      const redundancy = maxOverlap(pool[i].feats, ordered.slice(-LOOKBACK));
      const value = pool[i].score - DIVERSITY_WEIGHT * redundancy;
      if (value > bestValue) {
        bestValue = value;
        bestIndex = i;
      }
    }

    ordered.push(pool.splice(bestIndex, 1)[0].product);
  }

  return ordered;
}

/** Highest Jaccard similarity between a candidate and any recent card. */
function maxOverlap(candidate: Set<string>, recent: Product[]): number {
  let max = 0;
  for (const product of recent) {
    max = Math.max(max, jaccard(candidate, new Set(features(product))));
  }
  return max;
}

function jaccard(a: Set<string>, b: Set<string>): number {
  let intersection = 0;
  for (const value of a) if (b.has(value)) intersection++;
  const union = a.size + b.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

/** Deterministic sub-epsilon offset from an id, to make ordering stable. */
function jitter(id: string): number {
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) | 0;
  return (Math.abs(hash) % 1000) * 1e-9;
}
