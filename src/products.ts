import type { Brand, Product } from "./types";

// Per-brand shipping + origin. The whole pitch: one cart, one shipping fee.
export const BRAND_INFO: Record<Brand, { shipsFrom: string; shipping: number }> = {
  Khaadi: { shipsFrom: "Karachi", shipping: 250 },
  Limelight: { shipsFrom: "Lahore", shipping: 199 },
  Outfitters: { shipsFrom: "Lahore", shipping: 220 },
  Sapphire: { shipsFrom: "Karachi", shipping: 250 },
  "Gul Ahmed": { shipsFrom: "Karachi", shipping: 175 },
};

export const COMBINED_SHIPPING = 249; // flat, no matter how many brands

type Seed = Omit<Product, "shipsFrom" | "shipping">;

const SEEDS: Seed[] = [
  { id: "k1", name: "Embroidered Lawn 3-Piece", brand: "Khaadi", category: "Lawn Suit", price: 8990, sizes: ["S", "M", "L"], colors: ["#e8b4bc", "#b56576"], emoji: "🧵" },
  { id: "k2", name: "Slub Cotton Kurta", brand: "Khaadi", category: "Kurta", price: 3490, sizes: ["XS", "S", "M", "L", "XL"], colors: ["#f2e8cf", "#a3b18a"], emoji: "👚" },
  { id: "k3", name: "Printed Cambric Shirt", brand: "Khaadi", category: "Pret", price: 4290, sizes: ["S", "M", "L"], colors: ["#cad2c5", "#84a98c"], emoji: "👗" },
  { id: "l1", name: "Chikankari Pret Shirt", brand: "Limelight", category: "Pret", price: 5990, sizes: ["S", "M", "L", "XL"], colors: ["#fefae0", "#dda15e"], emoji: "🌼" },
  { id: "l2", name: "2-Piece Khaddar Suit", brand: "Limelight", category: "Unstitched", price: 4590, sizes: ["M", "L"], colors: ["#d8e2dc", "#9d8189"], emoji: "🧶" },
  { id: "l3", name: "Basic Jersey Kurti", brand: "Limelight", category: "Kurta", price: 1990, sizes: ["XS", "S", "M", "L"], colors: ["#ffe5ec", "#ff8fab"], emoji: "👚" },
  { id: "l4", name: "Printed Lawn Dupatta", brand: "Limelight", category: "Dupatta", price: 1290, sizes: ["M"], colors: ["#e0fbfc", "#98c1d9"], emoji: "🧣" },
  { id: "o1", name: "Relaxed Straight Jeans", brand: "Outfitters", category: "Bottoms", price: 3999, sizes: ["S", "M", "L", "XL"], colors: ["#adb5bd", "#495057"], emoji: "👖" },
  { id: "o2", name: "Oversized Graphic Tee", brand: "Outfitters", category: "Pret", price: 1899, sizes: ["XS", "S", "M", "L", "XL"], colors: ["#e9ecef", "#212529"], emoji: "👕" },
  { id: "o3", name: "Cropped Utility Jacket", brand: "Outfitters", category: "Pret", price: 5499, sizes: ["S", "M", "L"], colors: ["#d4a373", "#6c584c"], emoji: "🧥" },
  { id: "o4", name: "High-Rise Cargo Pants", brand: "Outfitters", category: "Bottoms", price: 4299, sizes: ["S", "M", "L"], colors: ["#ccd5ae", "#606c38"], emoji: "👖" },
  { id: "s1", name: "Silk Blend Formal 3-Piece", brand: "Sapphire", category: "Pret", price: 12990, sizes: ["S", "M", "L"], colors: ["#cdb4db", "#7b2cbf"], emoji: "✨" },
  { id: "s2", name: "Embroidered Lawn Shirt", brand: "Sapphire", category: "Lawn Suit", price: 6990, sizes: ["S", "M", "L", "XL"], colors: ["#ffcad4", "#f4978e"], emoji: "🧵" },
  { id: "s3", name: "Cotton Net Dupatta", brand: "Sapphire", category: "Dupatta", price: 1990, sizes: ["M"], colors: ["#fcd5ce", "#e29578"], emoji: "🧣" },
  { id: "g1", name: "Unstitched Khaddar 3-Piece", brand: "Gul Ahmed", category: "Unstitched", price: 5390, sizes: ["M", "L"], colors: ["#f6bd60", "#f7ede2"], emoji: "🧶" },
  { id: "g2", name: "Ready-to-Wear Kurti", brand: "Gul Ahmed", category: "Kurta", price: 2890, sizes: ["XS", "S", "M", "L", "XL"], colors: ["#84dcc6", "#a5ffd6"], emoji: "👚" },
  { id: "g3", name: "Printed Twill Trousers", brand: "Gul Ahmed", category: "Bottoms", price: 2490, sizes: ["S", "M", "L"], colors: ["#bde0fe", "#a2d2ff"], emoji: "👖" },
  { id: "g4", name: "Winter Pashmina Shawl", brand: "Gul Ahmed", category: "Dupatta", price: 3990, sizes: ["M"], colors: ["#e5989b", "#b5838d"], emoji: "🧣" },
];

export const PRODUCTS: Product[] = SEEDS.map((s) => ({
  ...s,
  shipsFrom: BRAND_INFO[s.brand].shipsFrom,
  shipping: BRAND_INFO[s.brand].shipping,
}));

export const ALL_BRANDS = Object.keys(BRAND_INFO) as Brand[];
export const ALL_SIZES = ["XS", "S", "M", "L", "XL"] as const;
