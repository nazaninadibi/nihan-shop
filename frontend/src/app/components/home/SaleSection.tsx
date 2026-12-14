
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

  return (
    <section
      id="discounts"
      className="mx-auto max-w-[1600px] px-3 py-10 sm:px-6 sm:py-14"
    >
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-widest text-red-600">
            SPECIAL OFFERS
          </p>

          <h2 className="mt-2 text-2xl font-black sm:text-3xl">
            پیشنهادهای ویژه نیهان
          </h2>

          <p className="mt-2 text-sm text-[#77766e]">
            انتخاب‌های جذاب با قیمت‌های استثنایی
          </p>
        </div>

        {!loading && !error && discountedProducts.length > 0 && (
          <span className="rounded-full bg-red-50 px-4 py-2 text-xs font-bold text-red-600">
            {discountedProducts.length} محصول تخفیف‌دار
          </span>
        )}
      </div>

      {loading && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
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

          <p className="mt-2 text-sm text-[#77766e]">
            محصولات دارای قیمت قبل از تخفیف، اینجا نمایش داده می‌شوند.
          </p>
        </div>
      )}

      {!loading && !error && discountedProducts.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
          {discountedProducts.slice(0, 8).map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              showDiscount
            />
          ))}
        </div>
      )}
    </section>
  );
}
