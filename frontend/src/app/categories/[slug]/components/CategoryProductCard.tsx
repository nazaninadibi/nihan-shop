
import Link from "next/link";
import type { Product } from "@/types/product";

type CategoryProductCardProps = {
  product: Product;
  getProductImage: (image?: string | null) => string;
  formatPrice: (value: number | string) => string;
};

export default function CategoryProductCard({
  product,
  getProductImage,
  formatPrice,
}: CategoryProductCardProps) {
  return (
    <Link
      href={`/products/${product.slug}`}
      className="group overflow-hidden rounded-2xl border border-[#e8e1d6] bg-white transition hover:-translate-y-1 hover:shadow-lg"
    >
      <div className="aspect-[4/5] overflow-hidden bg-[#e7e1d8]">
        <img
          src={getProductImage(product.image)}
          alt={product.name}
          loading="lazy"
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
      </div>

      <div className="p-3 sm:p-4">
        <h2 className="line-clamp-2 text-sm font-bold">
          {product.name}
        </h2>

        <p className="mt-3 text-sm font-black text-[#687F45]">
          {formatPrice(product.price)} تومان
        </p>

        {product.stock <= 0 && (
          <p className="mt-2 text-xs text-red-600">
            ناموجود
          </p>
        )}
      </div>
    </Link>
  );
}
