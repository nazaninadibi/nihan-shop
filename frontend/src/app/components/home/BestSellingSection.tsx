
import Link from "next/link";
import type { Product } from "@/types/product";
import ProductCard from "../products/ProductCard";

type BestSellingSectionProps = {
  products: Product[];
};

export default function BestSellingSection({
  products,
}: BestSellingSectionProps) {
  const bestSellingProducts = [...products].sort(
    (a, b) => (b.sales_count ?? 0) - (a.sales_count ?? 0)
  );

  return (
    <section
      id="sale"
      className="mx-auto max-w-[1600px] px-3 pb-4 sm:px-6 sm:pb-6"
    >
      <div className="rounded-2xl bg-[#30322b] p-3 sm:p-5">
        <div className="mb-4 flex items-center justify-between gap-3 text-white">
          <h2 className="text-lg font-black sm:text-2xl">
            پرفروش‌ترین محصولات نیهان
          </h2>

          <Link
            href="/products?sort=bestselling"
            className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[#d9d5a5]/50 bg-[#68734f] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#7b875e] sm:px-5 sm:py-2.5 sm:text-sm"
          >
            مشاهده همه
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4"
              aria-hidden="true"
            >
              <path d="M19 12H5" />
              <path d="m12 19-7-7 7-7" />
            </svg>
          </Link>
        </div>

        {bestSellingProducts.length > 0 ? (
          <div className="overflow-hidden">
            <div className="best-selling-track flex w-max" dir="rtl">
              {[...bestSellingProducts, ...bestSellingProducts].map(
                (product, index) => (
                  <div
                    key={`${product.id}-${index}`}
                    dir="rtl"
                    className="w-[220px] shrink-0 px-2 sm:w-[280px]"
                  >
                    <ProductCard product={product} />
                  </div>
                )
              )}
            </div>
          </div>
        ) : (
          <p className="py-8 text-center text-sm text-white/70">
            هنوز محصولی برای نمایش وجود ندارد.
          </p>
        )}
      </div>
    </section>
  );
}
