export type Brand = "Outfitters" | "Sapphire" | "Gul Ahmed" | "J." | "Khaadi";

/** Free-form: menswear ("Kurta", "Shirt", …) and womenswear terms both appear. */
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
  shipping: number; // PKR, charged once per brand when bought direct
}

export interface CartItem {
  product: Product;
  size: Size;
}

export type Gender = "Menswear" | "Womenswear" | "Everything";

export interface Profile {
  name: string;
  age: number | null;
  gender: Gender;
  favBrands: Brand[];
}
