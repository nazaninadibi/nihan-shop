"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import type { Product } from "@/types/product";
import ProductCard from "../products/ProductCard";

type LatestProductsProps = {
  products: Product[];
  loading: boolean;
  error: string;
  formatPrice: (value: number | string) => string;
};

export default function LatestProducts({
  products,
  loading,
  error,
  formatPrice,
}: LatestProductsProps) {
  const productsSliderRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartX = useRef(0);
  const scrollStartX = useRef(0);

  // این prop برای سازگاری با صفحه اصلی نگه داشته شده است.
  void formatPrice;

  const handleMouseDragStart = (
    e: React.MouseEvent<HTMLDivElement>
  ) => {
    if (!productsSliderRef.current) return;

    setIsDragging(true);
    dragStartX.current = e.clientX;
    scrollStartX.current = productsSliderRef.current.scrollLeft;
  };

  const handleMouseDragMove = (
    e: React.MouseEvent<HTMLDivElement>
  ) => {
    if (!isDragging || !productsSliderRef.current) return;

    e.preventDefault();

    const distance = e.clientX - dragStartX.current;

    productsSliderRef.current.scrollLeft =
      scrollStartX.current - distance;
  };

  const handleMouseDragEnd = () => {
    setIsDragging(false);
  };

  return (
    <section
      id="products"
      className="mx-auto max-w-[1600px] px-3 pb-8 pt-2 sm:px-6 sm:pb-12"
    >
      {/* عنوان و دکمه مشاهده همه */}
      <div className="mb-4 flex items-center justify-between gap-3 sm:mb-5">
        <div>
          <h2 className="text-xl font-black text-[#30322b] sm:text-3xl">
            کالکشن جدید نیهان
          </h2>

          <p className="mt-1 text-xs text-[#85856a] sm:text-sm">
            جدیدترین انتخاب‌ها برای استایل خاص تو
          </p>
        </div>

        <Link
          href="/products"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#68734f] bg-[#68734f] px-3 py-2 text-[11px] font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-[#555f40] hover:shadow-md sm:px-4 sm:py-2.5 sm:text-xs"
        >
          <span className="text-white">مشاهده همه محصولات</span>

          <svg
            className="h-3.5 w-3.5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="white"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M19 12H5" />
            <path d="m12 19-7-7 7-7" />
          </svg>
        </Link>
      </div>

      {/* حالت بارگذاری */}
      {loading && (
        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="animate-pulse rounded-2xl bg-[#fbf9f5] p-3"
            >
              <div className="aspect-[4/4.7] rounded-xl bg-[#e7e1d8]" />
              <div className="mt-4 h-4 w-3/4 rounded bg-[#e7e1d8]" />
              <div className="mt-3 h-4 w-1/2 rounded bg-[#e7e1d8]" />
              <div className="mt-5 h-9 rounded-full bg-[#e7e1d8]" />
            </div>
          ))}
        </div>
      )}

      {/* حالت خطا */}
      {!loading && error && (
        <div className="rounded-2xl border border-red-200 bg-[#fbf9f5] px-5 py-10 text-center">
          <p className="font-bold text-red-700">{error}</p>

          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-5 rounded-full bg-[#292b25] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#85856a]"
          >
            تلاش دوباره
          </button>
        </div>
      )}

      {/* حالت بدون محصول */}
      {!loading && !error && products.length === 0 && (
        <div className="rounded-2xl bg-[#fbf9f5] px-5 py-12 text-center">
          <p className="text-lg font-bold">
            هنوز محصولی برای نمایش وجود ندارد.
          </p>

          <p className="mt-2 text-sm text-[#77766e]">
            محصولات فعال را از پنل مدیریت Django اضافه کن.
          </p>
        </div>
      )}

      {/* محصولات */}
      {!loading && !error && products.length > 0 && (
        <div
          ref={productsSliderRef}
          dir="rtl"
          onMouseDown={handleMouseDragStart}
          onMouseMove={handleMouseDragMove}
          onMouseUp={handleMouseDragEnd}
          onMouseLeave={handleMouseDragEnd}
          onTouchStart={() => setIsDragging(false)}
          className={`flex items-stretch gap-3 overflow-x-auto snap-x snap-proximity scroll-smooth rounded-xl pb-4 sm:gap-5
            [ -webkit-overflow-scrolling:touch ]
            [&::-webkit-scrollbar]:h-1.5
            [&::-webkit-scrollbar-track]:rounded-full
            [&::-webkit-scrollbar-track]:bg-[#e5e0d5]
            [&::-webkit-scrollbar-thumb]:rounded-full
            [&::-webkit-scrollbar-thumb]:bg-[#85856a]
            [&::-webkit-scrollbar-thumb:hover]:bg-[#555f40]
            ${
              isDragging
                ? "cursor-grabbing select-none"
                : "cursor-grab"
            }`}
        >
          {[...products]
            .sort(
              (a, b) =>
                new Date(b.created_at || 0).getTime() -
                new Date(a.created_at || 0).getTime()
            )
            .slice(0, 9)
            .map((product) => (
              <div
                key={product.id}
                className= "w-[65%] shrink-0 snap-start sm:w-[38%] lg:w-[22%]"
              >
                <ProductCard product={product} />
              </div>
            ))}

          {/* دایره مشاهده همه محصولات در انتهای اسلایدر */}
          <div className="flex w-[120px] shrink-0 snap-start items-center justify-center sm:w-[150px]">
            <Link
              href="/products"
              aria-label="مشاهده همه محصولات نیهان"
              className="group flex h-[105px] w-[105px] flex-col items-center justify-center gap-2 rounded-full border border-[#c7c3a9] bg-[#eeece2] text-[#555f40] shadow-sm transition duration-300 hover:scale-105 hover:border-[#85856a] hover:bg-[#68734f] hover:text-white hover:shadow-lg sm:h-[125px] sm:w-[125px]"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/80 text-[#68734f] transition group-hover:bg-white">
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M19 12H5" />
                  <path d="m12 19-7-7 7-7" />
                </svg>
              </span>

              <span className="text-center text-[11px] font-bold sm:text-xs">
                همه محصولات
              </span>
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}