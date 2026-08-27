import type { Brand, Product, Size } from "./types";

/**
 * The catalogue. In the MVP this is a hand-built file; in production it would
 * be fed by each store's API (Shopify Storefront, etc.). Either way, THIS is
 * the only file a new brand — or a new country — needs to touch. Nothing in
 * the UI or the recommender knows the brand list.
 *
 * Images: Outfitters / Gul Ahmed / J. use the stores' real product photos
 * (their CDNs allow hotlinking). Sapphire and Khaadi lazy-load behind a
 * bot wall, so those rows fall back to representative stock imagery — the
 * product links are still the genuine article.
 */

// Per-brand delivery: origin city + what that store charges to ship direct.
// The gap between the sum of these and COMBINED_SHIPPING is the saving Pasand
// surfaces in the bag.
export const BRAND_INFO: Record<
  Brand,
  { shipsFrom: string; shipping: number }
> = {
  Outfitters: { shipsFrom: "Lahore", shipping: 220 },
  Sapphire: { shipsFrom: "Lahore", shipping: 250 },
  "Gul Ahmed": { shipsFrom: "Karachi", shipping: 199 },
  "J.": { shipsFrom: "Karachi", shipping: 200 },
  Khaadi: { shipsFrom: "Karachi", shipping: 250 },
};

/** One flat delivery fee for the whole bag, however many stores it spans. */
export const COMBINED_SHIPPING = 249;

// Shared size sets to keep the seed list below readable.
const S: Size[] = ["S", "M", "L", "XL"];
const SM: Size[] = ["S", "M", "L"];

// URL builders so each seed row stays a single line.
const SHOPIFY = (store: string, file: string) =>
  `https://cdn.shopify.com/s/files/1/${store}/files/${file}?width=900`;

const UNSPLASH = (id: string) =>
  `https://images.unsplash.com/${id}?q=75&w=900&auto=format&fit=crop`;

// Gradient shown under each photo while it loads, and as the fallback if the
// image 404s — so a card is never blank.
const PALETTE: [string, string][] = [
  ["#e9e4dc", "#b7a98f"],
  ["#d7e3e6", "#7d9aa3"],
  ["#e7d9d2", "#a5786a"],
  ["#dfe2d6", "#8a9a6f"],
  ["#e5dbe6", "#8f7aa8"],
  ["#e6ddc9", "#c1a15a"],
];

type Seed = Omit<Product, "shipsFrom" | "shipping" | "colors"> & {
  colors?: [string, string];
};

const SEEDS: Seed[] = [
  // ---------------- Outfitters (real: outfitters.com.pk) ----------------
  {
    id: "of1",
    name: "Button Up Shirt",
    brand: "Outfitters",
    category: "Shirt",
    price: 3590,
    sizes: S,
    image: SHOPIFY("2290/7887", "F1008103120.jpg"),
    link: "https://outfitters.com.pk/products/f1008-103",
  },
  {
    id: "of2",
    name: "Button Up Shirt — Ecru",
    brand: "Outfitters",
    category: "Shirt",
    price: 4890,
    sizes: S,
    image: SHOPIFY("2290/7887", "F1007103004.jpg"),
    link: "https://outfitters.com.pk/products/f1007-103",
  },
  {
    id: "of3",
    name: "Seersucker Checkered Shirt",
    brand: "Outfitters",
    category: "Shirt",
    price: 3490,
    sizes: S,
    image: SHOPIFY("2290/7887", "F1126103999.jpg"),
    link: "https://outfitters.com.pk/products/f1126-103",
  },
  {
    id: "of4",
    name: "Seersucker Striped Shirt",
    brand: "Outfitters",
    category: "Shirt",
    price: 3790,
    sizes: S,
    image: SHOPIFY(
      "2290/7887",
      "F1145103999_9cf7573d-0f11-4935-9ceb-6366a786b6b8.jpg",
    ),
    link: "https://outfitters.com.pk/products/f1145-103",
  },
  {
    id: "of5",
    name: "All Over Print Shirt",
    brand: "Outfitters",
    category: "Shirt",
    price: 3090,
    sizes: S,
    image: SHOPIFY("2290/7887", "F1087103999_2.jpg"),
    link: "https://outfitters.com.pk/products/f1087-103",
  },

  // ---------------- Gul Ahmed / Ideas Man (real: gulahmedshop.com) ----------------
  {
    id: "ga1",
    name: "Regular Fit Styling Kurta — Off White",
    brand: "Gul Ahmed",
    category: "Kurta",
    price: 3370,
    sizes: S,
    image: SHOPIFY(
      "0706/3253/8159",
      "Men-Kurta-Color-Off-White-100_-Cotton-Regular-Fit-KR-STY25-002-Half-Front.jpg",
    ),
    link: "https://www.gulahmedshop.com/products/regular-fit-styling-kurta-kr-sty25-002",
  },
  {
    id: "ga2",
    name: "Regular Fit Styling Kurta — Ivory",
    brand: "Gul Ahmed",
    category: "Kurta",
    price: 3370,
    sizes: S,
    image: SHOPIFY(
      "0706/3253/8159",
      "Men-Kurta-Color-Off-White-100_-Cotton-Regular-Fit-KR-STY25-087-Half-Front.jpg",
    ),
    link: "https://www.gulahmedshop.com/products/regular-fit-styling-kurta-kr-sty25-087",
  },
  {
    id: "ga3",
    name: "Regular Fit Kurta — Dark Purple",
    brand: "Gul Ahmed",
    category: "Kurta",
    price: 3370,
    sizes: S,
    image: SHOPIFY(
      "0706/3253/8159",
      "Men-Kurta-Color-Dark-Purple-100_-Cotton-Regular-Fit-KR-BSC25-005-Half-Front.jpg",
    ),
    link: "https://www.gulahmedshop.com/products/regular-fit-styling-kurta-kr-bsc25-005",
  },
  {
    id: "ga4",
    name: "Blended Styling Kurta — Grey",
    brand: "Gul Ahmed",
    category: "Kurta",
    price: 5094,
    sizes: SM,
    image: SHOPIFY(
      "0706/3253/8159",
      "men-kurta-color-grey-blended-regular-fit-kp-sty25-004-half-front.jpg",
    ),
    link: "https://www.gulahmedshop.com/products/regular-fit-styling-kurta-kp-sty25-004",
  },
  {
    id: "ga5",
    name: "Kurta & Pajama Set — Blue",
    brand: "Gul Ahmed",
    category: "Kurta Pajama",
    price: 5394,
    sizes: SM,
    image: SHOPIFY(
      "0706/3253/8159",
      "men-kurta-color-blue-blended-regular-fit-kp-sty25-015-front.jpg",
    ),
    link: "https://www.gulahmedshop.com/products/regular-fit-styling-kurta-and-pajama-kp-sty25-015",
  },

  // ---------------- J. / Junaid Jamshed (real: junaidjamshed.com) ----------------
  {
    id: "jj1",
    name: "Maroon Semi-Formal Cotton Kurta",
    brand: "J.",
    category: "Kurta",
    price: 4490,
    sizes: S,
    image: SHOPIFY("0702/2487/1584", "47727_1_-Copy.jpg"),
    link: "https://www.junaidjamshed.com/collections/mens-kurta/products/maroon-semi-formal-cotton-kurta-jjks60202",
  },
  {
    id: "jj2",
    name: "Black Schiffli Cotton Kurta",
    brand: "J.",
    category: "Kurta",
    price: 7990,
    sizes: S,
    image: SHOPIFY("0702/2487/1584", "JJK-50698_2.jpg"),
    link: "https://www.junaidjamshed.com/collections/mens-kurta/products/black-semi-formal-schiffli-cotton-kurta-jjks50698",
  },
  {
    id: "jj3",
    name: "Brown Dip-Dye Cotton Kurta",
    brand: "J.",
    category: "Kurta",
    price: 4990,
    sizes: S,
    image: SHOPIFY("0702/2487/1584", "47727_1.jpg"),
    link: "https://www.junaidjamshed.com/collections/mens-kurta/products/brown-dip-dye-plain-cotton-kurta-jjka47727",
  },
  {
    id: "jj4",
    name: "Blue Dip-Dye Cotton Kurta",
    brand: "J.",
    category: "Kurta",
    price: 4990,
    sizes: S,
    image: SHOPIFY("0702/2487/1584", "47726_1.jpg"),
    link: "https://www.junaidjamshed.com/collections/mens-kurta/products/blue-dip-dye-plain-cotton-kurta-jjka47726",
  },
  {
    id: "jj5",
    name: "Dark Green Dip-Dye Cotton Kurta",
    brand: "J.",
    category: "Kurta",
    price: 4990,
    sizes: S,
    image: SHOPIFY("0702/2487/1584", "47724_3.jpg"),
    link: "https://www.junaidjamshed.com/collections/mens-kurta/products/dark-green-dip-dye-plain-cotton-kurta-jjka47724",
  },

  // ---------------- Sapphire (real names/prices/links: pk.sapphireonline.pk) ----------------
  {
    id: "sp1",
    name: "Premium Cotton Jacquard Kurta — Royal Blue",
    brand: "Sapphire",
    category: "Kurta",
    price: 4990,
    sizes: S,
    image: UNSPLASH("photo-1727835523545-70ee992b5763"),
    link: "https://pk.sapphireonline.pk/collections/kurtas/products/MSTKR26V6300.html",
  },
  {
    id: "sp2",
    name: "Embroidered Cotton Jacquard Kurta — Grey",
    brand: "Sapphire",
    category: "Kurta",
    price: 4990,
    sizes: S,
    image: UNSPLASH("photo-1744551358303-46edae8b374b"),
    link: "https://pk.sapphireonline.pk/collections/kurtas/products/MSTEKR26V610.html",
  },
  {
    id: "sp3",
    name: "Premium Cotton Jacquard Kurta — Olive",
    brand: "Sapphire",
    category: "Kurta",
    price: 4990,
    sizes: S,
    image: UNSPLASH("photo-1727835523550-18478cacefa2"),
    link: "https://pk.sapphireonline.pk/collections/kurtas/products/MSTKR26V6500.html",
  },
  {
    id: "sp4",
    name: "Embroidered Cotton Jacquard Kurta — Black",
    brand: "Sapphire",
    category: "Kurta",
    price: 4990,
    sizes: SM,
    image: UNSPLASH("photo-1647689662423-7948c8523256"),
    link: "https://pk.sapphireonline.pk/collections/kurtas/products/MSTEKR26V620.html",
  },
  {
    id: "sp5",
    name: "Premium Cotton Jacquard Kurta — Off White",
    brand: "Sapphire",
    category: "Kurta",
    price: 4990,
    sizes: S,
    image: UNSPLASH("photo-1734418038940-2e5ee6a1b478"),
    link: "https://pk.sapphireonline.pk/collections/kurtas/products/MSTKR26V6400.html",
  },

  // ---------------- Khaadi Man (representative — Khaadi's online menswear is limited) --
  {
    id: "kh1",
    name: "Kaamdaani Cotton Kurta",
    brand: "Khaadi",
    category: "Kurta",
    price: 4290,
    sizes: S,
    image: UNSPLASH("photo-1734418038517-ffc3a6a6751f"),
    link: "https://pk.khaadi.com/",
  },
  {
    id: "kh2",
    name: "Wash & Wear Kameez Shalwar",
    brand: "Khaadi",
    category: "Kameez Shalwar",
    price: 6990,
    sizes: S,
    image: UNSPLASH("photo-1734418042215-a1b79c18698f"),
    link: "https://pk.khaadi.com/",
  },
  {
    id: "kh3",
    name: "Textured Blend Kurta",
    brand: "Khaadi",
    category: "Kurta",
    price: 3990,
    sizes: S,
    image: UNSPLASH("photo-1734418046848-6d168e211b45"),
    link: "https://pk.khaadi.com/",
  },
  {
    id: "kh4",
    name: "Printed Cotton Kurta",
    brand: "Khaadi",
    category: "Kurta",
    price: 3490,
    sizes: SM,
    image: UNSPLASH("photo-1734418042708-ac3a4bc3663f"),
    link: "https://pk.khaadi.com/",
  },
  {
    id: "kh5",
    name: "Blended Waistcoat",
    brand: "Khaadi",
    category: "Waistcoat",
    price: 5490,
    sizes: S,
    image: UNSPLASH("photo-1734418046223-567d550f457d"),
    link: "https://pk.khaadi.com/",
  },
];

export const PRODUCTS: Product[] = SEEDS.map((s, i) => ({
  ...s,
  colors: s.colors ?? PALETTE[i % PALETTE.length],
  shipsFrom: BRAND_INFO[s.brand].shipsFrom,
  shipping: BRAND_INFO[s.brand].shipping,
}));

export const ALL_BRANDS = Object.keys(BRAND_INFO) as Brand[];
export const ALL_SIZES = ["XS", "S", "M", "L", "XL"] as const;
