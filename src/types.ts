export type Brand =
  | "Khaadi"
  | "Limelight"
  | "Outfitters"
  | "Sapphire"
  | "Gul Ahmed";

export type Category =
  | "Kurta"
  | "Lawn Suit"
  | "Pret"
  | "Unstitched"
  | "Bottoms"
  | "Dupatta";

export type Size = "XS" | "S" | "M" | "L" | "XL";

export interface Product {
  id: string;
  name: string;
  brand: Brand;
  category: Category;
  price: number; // PKR
  sizes: Size[];
  image: string;
  colors: [string, string]; // gradient shown if the image fails to load
  shipsFrom: string;
  shipping: number; // PKR, per brand
}

export interface CartItem {
  product: Product;
  size: Size;
}
