
"use client";

import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/types/product";
import { useFavorites } from "./FavoritesProvider";

const FALLBACK_IMAGE = "/images/hero.png";

function formatPrice(value: number | string) {
  const amount = Number(value);

  if (!Number.isFinite(amount)) return String(value);

  return new Intl.NumberFormat("fa-IR").format(amount);
}

function getProductImage(image?: string | null) {
  if (!image) return FALLBACK_IMAGE;

  if (image.startsWith("http://") || image.startsWith("https://")) {
    return image;
  }

  const backendUrl =
    process.env.NEXT_PUBLIC_DJANGO_API_URL || "http://127.0.0.1:8000";

  return `${backendUrl}${image.startsWith("/") ? "" : "/"}${image}`;
}

function getColorCode(color?: string) {
  const value = (color || "").trim().toLowerCase();

  const colorMap: Record<string, string> = {
    "مشکی": "#252525",
    "سیاه": "#252525",
    "سفید": "#ffffff",
    "قرمز": "#c93636",
    "آبی": "#4d6fba",
    "سرمه‌ای": "#263653",
    "سبز": "#647658",
    "زیتونی": "#73795d",
    "قهوه‌ای": "#86664f",
    "کرم": "#ded1b8",
    "طوسی": "#929292",
    "خاکستری": "#929292",
    "صورتی": "#dca7b6",
    "بژ": "#c8b49a",
  };

  return colorMap[value] || "#b9ad9b";
}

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

export default function ProductCard({
  product,
}: {
  product: Product;
  showDiscount?: boolean;
}) {
  const { isFavorite, toggleFavorite, loadingIds } = useFavorites();

  const favorite = isFavorite(product.id);
  const favoriteLoading = loadingIds.includes(product.id);

  const variants = product.variants || [];

  const availableStock =
    variants.length > 0
      ? variants.reduce(
          (total, variant) => total + Math.max(0, variant.stock || 0),
          0
        )
      : product.stock || 0;

  const colors = Array.from(
    new Set(
      variants
        .map((variant) => variant.color)
        .filter((color): color is string => Boolean(color))
    )
  );

  const sizes = Array.from(
    new Set(
      variants
        .map((variant) => variant.size)
        .filter((size): size is string => Boolean(size))
    )
  );

  const isAvailable = availableStock > 0;

  const productUrl = `/products/${encodeURIComponent(
    product.slug || String(product.id)
  )}`;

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
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-[#e9e4da] bg-[#fbf9f5] p-2 transition duration-300 hover:-translate-y-1 hover:border-[#c9c4ad] hover:shadow-lg sm:p-3">
      <Link
        href={productUrl}
        aria-label={`مشاهده جزئیات ${product.name}`}
        className="absolute inset-0 z-10 rounded-2xl"
      />

      {/* تصویر محصول */}
      <div className="relative aspect-[4/4.7] shrink-0 overflow-hidden rounded-xl bg-[#e7e1d8]">
        <Image
          src={getProductImage(product.image)}
          alt={product.name}
          fill
          unoptimized
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-cover transition duration-500 group-hover:scale-105"
        />

        {/* نشان خورشیدی تخفیف */}
        {hasDiscount && (
          <div
            className="pointer-events-none absolute left-2 top-2 z-20 flex h-[52px] w-[52px] items-center justify-center bg-[#354832] text-center text-[#fffdf6] shadow-md [clip-path:polygon(50%_0%,59%_13%,72%_5%,76%_21%,92%_17%,89%_34%,100%_43%,88%_54%,97%_68%,80%_74%,82%_91%,65%_87%,54%_100%,44%_86%,28%_96%,25%_79%,8%_82%,13%_65%,0%_53%,13%_42%,4%_27%,21%_24%,20%_7%,38%_13%)] sm:left-3 sm:top-3 sm:h-[60px] sm:w-[60px] lg:h-[66px] lg:w-[66px]"
          >
            <div className="flex flex-col items-center leading-none">
              <span className="text-[15px] font-black text-[#FFD166] drop-shadow-sm sm:text-[18px] lg:text-[19px]">
                {formatPrice(discountPercent)}٪
              </span>

              <span className="mt-0.5 text-[8px] font-extrabold text-[#fffdf6] sm:text-[9px]">
                تخفیف
              </span>
            </div>
          </div>
        )}

        {/* علاقه‌مندی */}
        <button
          type="button"
          disabled={favoriteLoading}
          aria-label={
            favorite
              ? `حذف ${product.name} از علاقه‌مندی‌ها`
              : `افزودن ${product.name} به علاقه‌مندی‌ها`
          }
          aria-pressed={favorite}
          onClick={() => toggleFavorite(product.id)}
          className={`absolute bottom-3 left-3 z-20 rounded-full bg-white/90 p-2 shadow-sm transition hover:bg-[#e9dfaa] disabled:cursor-wait disabled:opacity-50 ${
            favorite ? "text-red-600" : "text-[#252720]"
          }`}
        >
          <HeartIcon filled={favorite} />
        </button>

        {!isAvailable && (
          <div className="pointer-events-none absolute inset-0 z-[5] flex items-center justify-center bg-black/40">
            <span className="rounded-full bg-white px-4 py-2 text-sm font-bold text-[#252720]">
              ناموجود
            </span>
          </div>
        )}
      </div>

      {/* اطلاعات محصول */}
      <div className="pointer-events-none relative z-0 flex flex-1 flex-col px-1 pb-1 pt-2">
        {/* عنوان محصول */}
        <h3 className="line-clamp-2 text-lg font-extrabold leading-6 text-[#252720] sm:text-xl">
          {product.name}
        </h3>

        {/* سایزبندی */}
        <div className="mt-0 min-h-[38px]">
          {sizes.length > 0 && (
            <>
              <p className="mb-1.5 text-[10px] font-medium text-[#85856a]">
                سایزبندی
              </p>

              <div className="flex flex-wrap gap-1.5">
                {sizes.map((size) => (
                  <span
                    key={size}
                    className="rounded-lg border border-[#e4dfd3] bg-white px-2 py-0.5 text-[10px] font-semibold text-[#555f40]"
                  >
                    {size}
                  </span>
                ))}
              </div>
            </>
          )}
        </div>

        {/* رنگ‌بندی */}
        <div className="mt-1 min-h-[38px]">
          {colors.length > 0 && (
            <>
              <p className="mb-1.5 text-[10px] font-medium text-[#85856a]">
                رنگ‌بندی
              </p>

              <div className="flex flex-wrap items-center gap-1.5">
                {colors.map((color) => (
                  <span
                    key={color}
                    title={color}
                    className="h-[18px] w-[18px] rounded-full border border-black/10 shadow-sm"
                    style={{ backgroundColor: getColorCode(color) }}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        {/* قیمت */}
        <div className="mt-auto border-t border-[#e9e4da] pt-2">
          {hasDiscount && (
            <p className="mb-1 text-xs font-bold text-[#596747] line-through decoration-[#c46b61] decoration-2">
              {formatPrice(originalPrice)} تومان
            </p>
          )}

          <div className="flex flex-wrap items-baseline gap-1.5">
            <span className="text-lg font-black text-[#354832] sm:text-xl">
              {formatPrice(product.price)}
            </span>

            <span className="text-xs font-medium text-[#85856a]">
              تومان
            </span>
          </div>
        </div>

        {/* موجودی */}
        <div className="mt-2 min-h-[28px]">
          {isAvailable ? (
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#edf0e7] px-3 py-1 text-[10px] font-bold text-[#596747]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#71865b]" />
              موجود
            </div>
          ) : (
            <div className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-[10px] font-bold text-red-600">
              <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
              ناموجود
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
