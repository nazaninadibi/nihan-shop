
import type { Product } from "@/types/product";
import CategoryProductCard from "./CategoryProductCard";

type CategoryProductGridProps = {
  products: Product[];
  getProductImage: (image?: string | null) => string;
  formatPrice: (value: number | string) => string;
};

export default function CategoryProductGrid({
  products,
  getProductImage,
  formatPrice,
}: CategoryProductGridProps) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {products.map((product) => (
        <CategoryProductCard
          key={product.id}
          product={product}
          getProductImage={getProductImage}
          formatPrice={formatPrice}
        />
      ))}
    </div>
  );
}
