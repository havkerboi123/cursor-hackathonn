import type { Brand, CartItem, Product } from "./types";

const PREFS_KEY = "rack_prefs_v1";
const CART_KEY = "rack_cart_v1";
const PROFILE_KEY = "rack_profile_v1";

export type Gender = "Womenswear" | "Menswear" | "Everything";

export interface Profile {
  name: string;
  age: number | null;
  gender: Gender;
  favBrands: Brand[];
}

export interface Prefs {
  brand: Record<string, number>;
  category: Record<string, number>;
  price: Record<string, number>;
}

const EMPTY: Prefs = { brand: {}, category: {}, price: {} };

export function priceBand(price: number): string {
  if (price < 3000) return "under 3k";
  if (price < 6000) return "3k–6k";
  if (price < 10000) return "6k–10k";
  return "10k+";
}

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* ignore */
  }
}

export function loadPrefs(): Prefs {
  return read<Prefs>(PREFS_KEY, EMPTY);
}

export function resetPrefs(): Prefs {
  write(PREFS_KEY, EMPTY);
  return { brand: {}, category: {}, price: {} };
}

/** Nudge the taste model. Right swipe = +1, left swipe = -0.5. */
export function learn(prefs: Prefs, product: Product, liked: boolean): Prefs {
  const delta = liked ? 1 : -0.5;
  const next: Prefs = {
    brand: { ...prefs.brand },
    category: { ...prefs.category },
    price: { ...prefs.price },
  };
  next.brand[product.brand] = (next.brand[product.brand] ?? 0) + delta;
  next.category[product.category] = (next.category[product.category] ?? 0) + delta;
  next.price[priceBand(product.price)] =
    (next.price[priceBand(product.price)] ?? 0) + delta;
  write(PREFS_KEY, next);
  return next;
}

/** Higher = better match for what the user has been keeping. */
export function scoreProduct(prefs: Prefs, product: Product): number {
  return (
    (prefs.brand[product.brand] ?? 0) * 1.2 +
    (prefs.category[product.category] ?? 0) * 1.0 +
    (prefs.price[priceBand(product.price)] ?? 0) * 0.8
  );
}

/** The 3 strongest positive signals, for the "your feed is learning" chips. */
export function topTags(prefs: Prefs): string[] {
  const pick = (rec: Record<string, number>) =>
    Object.entries(rec)
      .filter(([, v]) => v > 0)
      .sort((a, b) => b[1] - a[1])[0]?.[0];
  return [pick(prefs.category), pick(prefs.brand), pick(prefs.price)].filter(
    (x): x is string => Boolean(x),
  );
}

export function loadCart(): CartItem[] {
  return read<CartItem[]>(CART_KEY, []);
}

export function saveCart(items: CartItem[]) {
  write(CART_KEY, items);
}

export function loadProfile(): Profile | null {
  return read<Profile | null>(PROFILE_KEY, null);
}

export function saveProfile(p: Profile) {
  write(PROFILE_KEY, p);
}

export function clearProfile() {
  try {
    localStorage.removeItem(PROFILE_KEY);
  } catch {
    /* ignore */
  }
}

/** Turn the onboarding answers into a starting taste model. */
export function prefsFromProfile(p: Profile): Prefs {
  const brand: Record<string, number> = {};
  p.favBrands.forEach((b) => {
    brand[b] = 3;
  });
  write(PREFS_KEY, { brand, category: {}, price: {} });
  return { brand, category: {}, price: {} };
}
