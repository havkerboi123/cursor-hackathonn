import { emptyTaste, type Taste } from "./recommender";
import type { CartItem, Profile } from "./types";

/** Bump the suffix if a shape changes so old blobs are ignored, not crashed on. */
const KEYS = {
  taste: "pasand.taste.v1",
  cart: "pasand.cart.v1",
  profile: "pasand.profile.v1",
} as const;

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage full or unavailable — the app still works, just won't persist */
  }
}

export const loadTaste = (): Taste => read(KEYS.taste, emptyTaste());
export const saveTaste = (taste: Taste): void => write(KEYS.taste, taste);

export const loadCart = (): CartItem[] => read<CartItem[]>(KEYS.cart, []);
export const saveCart = (items: CartItem[]): void => write(KEYS.cart, items);

export const loadProfile = (): Profile | null =>
  read<Profile | null>(KEYS.profile, null);
export const saveProfile = (profile: Profile): void =>
  write(KEYS.profile, profile);
