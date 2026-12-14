
export type ProductVariant = {
  id: number;
  size?: string;
  color?: string;
  stock?: number;
  price?: string | number | null;
  final_price?: number;
};

export type Product = {
  id: number;
  name: string;
  slug?: string;
  category?: number;
  category_name?: string;
  description?: string;
  price: string | number;
  original_price?: string | number | null;
  stock: number;
  image?: string | null;
  is_active?: boolean;
  variants?: ProductVariant[];
  average_rating?: number;
  reviews_count?: number;
  sales_count?: number;
  created_at?: string;
};

export type ProductsResponse = {
  count?: number;
  results?: Product[];
};

export type Category = {
  id: number;
  name: string;
  slug: string;
  parent: number | null;
  image: string | null;
  children?: Category[];
};
