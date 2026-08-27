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
  colors: [string, string]; // gradient stops for the card "photo"
  emoji: string;
  shipsFrom: string;
  shipping: number; // PKR, per brand
}

export interface CartItem {
  product: Product;
  size: Size;
}
