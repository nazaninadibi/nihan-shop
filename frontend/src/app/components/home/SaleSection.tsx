
"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import type { Product } from "@/types/product";
import ProductCard from "../products/ProductCard";

type SaleSectionProps = {
  products: Product[];
  loading: boolean;
  error: string;
};

export default function SaleSection({
  products,
  loading,
  error,
}: SaleSectionProps) {
  const sliderRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartX = useRef(0);
  const scrollStartX = useRef(0);

  const discountedProducts = products
    .filter((product) => {
      const price = Number(product.price);
      const originalPrice = Number(product.original_price);

      return (
        Number.isFinite(price) &&
        Number.isFinite(originalPrice) &&
        price > 0 &&
        originalPrice > price
      );
    })
    .sort((a, b) => {
      const discountA =
        (Number(a.original_price) - Number(a.price)) /
        Number(a.original_price);

      const discountB =
        (Number(b.original_price) - Number(b.price)) /
        Number(b.original_price);

      return discountB - discountA;
    });

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!sliderRef.current) return;

    setIsDragging(true);
    dragStartX.current = e.clientX;
    scrollStartX.current = sliderRef.current.scrollLeft;
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDragging || !sliderRef.current) return;

    e.preventDefault();
    sliderRef.current.scrollLeft =
      scrollStartX.current - (e.clientX - dragStartX.current);
  };

  const handleMouseUp = () => setIsDragging(false);

  return (
    <section
      id="discounts"
      className="mx-auto max-w-[1600px] px-3 py-10 sm:px-6 sm:py-14"
    >
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-widest text-red-600">
            SPECIAL OFFERS
          </p>

          <h2 className="mt-2 text-xl font-black sm:text-3xl">
            پیشنهادهای ویژه نیهان
          </h2>

          <p className="mt-2 text-xs text-[#77766e] sm:text-sm">
            انتخاب‌های جذاب با قیمت‌های استثنایی
          </p>
        </div>

        {!loading && !error && discountedProducts.length > 0 && (
          <span className="rounded-full bg-red-50 px-4 py-2 text-xs font-bold text-red-600">
            {discountedProducts.length.toLocaleString("fa-IR")} محصول تخفیف‌دار
          </span>
        )}
      </div>

      {loading && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="animate-pulse rounded-2xl bg-[#fbf9f5] p-3"
            >
              <div className="aspect-[4/4.7] rounded-xl bg-[#e7e1d8]" />
              <div className="mt-4 h-4 w-3/4 rounded bg-[#e7e1d8]" />
              <div className="mt-3 h-4 w-1/2 rounded bg-[#e7e1d8]" />
            </div>
          ))}
        </div>
      )}

      {!loading && error && (
        <p className="rounded-2xl bg-[#fbf9f5] px-5 py-10 text-center text-sm text-red-600">
          {error}
        </p>
      )}

      {!loading && !error && discountedProducts.length === 0 && (
        <div className="rounded-2xl bg-[#fbf9f5] px-5 py-12 text-center">
          <p className="font-bold">
            در حال حاضر محصول تخفیف‌داری وجود ندارد.
          </p>
        </div>
      )}

      {!loading && !error && discountedProducts.length > 0 && (
        <div
          ref={sliderRef}
          dir="rtl"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          className={`flex gap-3 overflow-x-auto scroll-smooth snap-x snap-proximity rounded-xl pb-4 sm:gap-5
            [&::-webkit-scrollbar]:h-1.5
            [&::-webkit-scrollbar-track]:rounded-full
            [&::-webkit-scrollbar-track]:bg-[#e5e0d5]
            [&::-webkit-scrollbar-thumb]:rounded-full
            [&::-webkit-scrollbar-thumb]:bg-[#85856a]
            ${isDragging ? "cursor-grabbing select-none" : "cursor-grab"}`}
        >
          {discountedProducts.slice(0, 5).map((product) => (
            <div
              key={product.id}
              className="w-[65%] shrink-0 snap-start sm:w-[38%] lg:w-[22%]"
            >
              <ProductCard product={product} showDiscount />
            </div>
          ))}

          <div className="flex w-[120px] shrink-0 snap-start items-center justify-center sm:w-[150px]">
            <Link
              href="/products/discounts"
              className="group flex h-[105px] w-[105px] flex-col items-center justify-center gap-2 rounded-full border border-[#c7c3a9] bg-[#eeece2] text-[#555f40] shadow-sm transition duration-300 hover:scale-105 hover:border-[#85856a] hover:bg-[#68734f] hover:text-white hover:shadow-lg sm:h-[125px] sm:w-[125px]"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/80 text-[#68734f]">
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M19 12H5" />
                  <path d="m12 19-7-7 7-7" />
                </svg>
              </span>

              <span className="text-center text-[11px] font-bold sm:text-xs">
                همه تخفیف‌دارها
              </span>
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}
