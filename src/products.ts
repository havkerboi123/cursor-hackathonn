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

const IMG = (id: string) =>
  `https://images.unsplash.com/${id}?q=70&w=900&auto=format&fit=crop`;

type Seed = Omit<Product, "shipsFrom" | "shipping">;

const SEEDS: Seed[] = [
  {
    id: "k1",
    name: "Embroidered Lawn 3-Piece",
    brand: "Khaadi",
    category: "Lawn Suit",
    price: 8990,
    sizes: ["S", "M", "L"],
    image: IMG("photo-1727835523545-70ee992b5763"),
    colors: ["#e8b4bc", "#b56576"],
  },
  {
    id: "l1",
    name: "Chikankari Pret Shirt",
    brand: "Limelight",
    category: "Pret",
    price: 5990,
    sizes: ["S", "M", "L", "XL"],
    image: IMG("photo-1655288828238-21d86ec971c3"),
    colors: ["#fefae0", "#dda15e"],
  },
  {
    id: "o1",
    name: "Relaxed Straight Jeans",
    brand: "Outfitters",
    category: "Bottoms",
    price: 3999,
    sizes: ["S", "M", "L", "XL"],
    image: IMG("photo-1622780432053-767528938f34"),
    colors: ["#adb5bd", "#495057"],
  },
  {
    id: "s1",
    name: "Silk Blend Formal 3-Piece",
    brand: "Sapphire",
    category: "Pret",
    price: 12990,
    sizes: ["S", "M", "L"],
    image: IMG("photo-1667665970124-2273c6ef3489"),
    colors: ["#cdb4db", "#7b2cbf"],
  },
  {
    id: "g1",
    name: "Unstitched Khaddar 3-Piece",
    brand: "Gul Ahmed",
    category: "Unstitched",
    price: 5390,
    sizes: ["M", "L"],
    image: IMG("photo-1628250521470-28c1fc54616c"),
    colors: ["#f6bd60", "#f7ede2"],
  },
];

export const PRODUCTS: Product[] = SEEDS.map((s) => ({
  ...s,
  shipsFrom: BRAND_INFO[s.brand].shipsFrom,
  shipping: BRAND_INFO[s.brand].shipping,
}));

export const ALL_BRANDS = Object.keys(BRAND_INFO) as Brand[];
export const ALL_SIZES = ["XS", "S", "M", "L", "XL"] as const;
