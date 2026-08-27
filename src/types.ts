export type Brand =
  | "Outfitters"
  | "Sapphire"
  | "Gul Ahmed"
  | "J."
  | "Khaadi";

export type Category = string;

export type Size = "XS" | "S" | "M" | "L" | "XL";

export interface Product {
  id: string;
  name: string;
  brand: Brand;
  category: Category;
  price: number; // PKR
  sizes: Size[];
  image: string;
  link: string; // real product / store page
  colors: [string, string]; // gradient shown if the image fails to load
  shipsFrom: string;
  shipping: number; // PKR, per brand
}

export interface CartItem {
  product: Product;
  size: Size;
}
