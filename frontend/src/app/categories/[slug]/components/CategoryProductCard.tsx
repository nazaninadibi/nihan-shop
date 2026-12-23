
"use client";

import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/types/product";
import { useFavorites } from "@/app/components/products/FavoritesProvider";

type CategoryProductCardProps = {
  product: Product;
  getProductImage: (image?: string | null) => string;
  formatPrice: (value: number | string) => string;
};

function HeartIcon({ filled }: { filled: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.6"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <path d="M20.8 8.8c0 5.1-8.8 10.2-8.8 10.2S3.2 13.9 3.2 8.8A4.7 4.7 0 0 1 12 6.2a4.7 4.7 0 0 1 8.8 2.6Z" />
    </svg>
  );
}

export default function CategoryProductCard({
  product,
  getProductImage,
  formatPrice,
}: CategoryProductCardProps) {
  const { isFavorite, toggleFavorite, loadingIds } = useFavorites();

  const favorite = isFavorite(product.id);
  const favoriteLoading = loadingIds.includes(product.id);

  const price = Number(product.price);
  const originalPrice = Number(product.original_price);

  const hasDiscount =
    Number.isFinite(originalPrice) &&
    Number.isFinite(price) &&
    originalPrice > price &&
    price > 0;

  const discountPercent = hasDiscount
    ? Math.round(((originalPrice - price) / originalPrice) * 100)
    : 0;

  return (
    <article className="group relative overflow-hidden rounded-2xl border border-[#e8e1d6] bg-white transition hover:-translate-y-1 hover:shadow-lg">
      <Link
        href={`/products/${product.slug}`}
        aria-label={`مشاهده ${product.name}`}
        className="absolute inset-0 z-10 rounded-2xl"
      />

      <div className="relative aspect-[4/5] overflow-hidden bg-[#e7e1d8]">
        <Image
          src={getProductImage(product.image)}
          alt={product.name}
          fill
          unoptimized
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-cover transition duration-500 group-hover:scale-105"
        />

        {hasDiscount && (
          <div className="pointer-events-none absolute left-2 top-2 z-20 flex h-[52px] w-[52px] items-center justify-center bg-[#354832] text-center text-[#fffdf6] shadow-md [clip-path:polygon(50%_0%,59%_13%,72%_5%,76%_21%,92%_17%,89%_34%,100%_43%,88%_54%,97%_68%,80%_74%,82%_91%,65%_87%,54%_100%,44%_86%,28%_96%,25%_79%,8%_82%,13%_65%,0%_53%,13%_42%,4%_27%,21%_24%,20%_7%,38%_13%)] sm:left-3 sm:top-3 sm:h-[60px] sm:w-[60px]">
            <div className="flex flex-col items-center leading-none">
              <span className="text-[15px] font-black text-[#FFD166]">
                {formatPrice(discountPercent)}٪
              </span>
              <span className="mt-0.5 text-[8px] font-extrabold">
                تخفیف
              </span>
            </div>
          </div>
        )}

        <button
          type="button"
          disabled={favoriteLoading}
          aria-label={
            favorite
              ? `حذف ${product.name} از علاقه‌مندی‌ها`
              : `افزودن ${product.name} به علاقه‌مندی‌ها`
          }
          aria-pressed={favorite}
          onClick={() => void toggleFavorite(product.id)}
          className={`absolute bottom-3 left-3 z-20 rounded-full bg-white/90 p-2 shadow-sm transition hover:bg-[#e9dfaa] disabled:cursor-wait disabled:opacity-50 ${
            favorite ? "text-red-600" : "text-[#252720]"
          }`}
        >
          <HeartIcon filled={favorite} />
        </button>

        {product.stock <= 0 && (
          <div className="pointer-events-none absolute inset-0 z-[5] flex items-center justify-center bg-black/40">
            <span className="rounded-full bg-white px-4 py-2 text-sm font-bold text-[#252720]">
              ناموجود
            </span>
          </div>
        )}
      </div>

      <div className="relative z-0 p-3 sm:p-4">
        <h2 className="line-clamp-2 text-sm font-bold">
          {product.name}
        </h2>

        {hasDiscount && (
          <p className="mt-2 text-xs font-bold text-[#596747] line-through decoration-[#c46b61] decoration-2">
            {formatPrice(originalPrice)} تومان
          </p>
        )}

        <p className="mt-2 text-sm font-black text-[#687F45]">
          {formatPrice(product.price)} تومان
        </p>

        {product.stock <= 0 && (
          <p className="mt-2 text-xs text-red-600">
            ناموجود
          </p>
        )}
      </div>
    </article>
  );
}
