
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import type { Product, ProductsResponse } from "@/types/product";
import ProductCard from "../../components/products/ProductCard";

export default function DiscountProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadProducts() {
      try {
        setLoading(true);
        setError("");

        let allProducts: Product[] = [];
        let page = 1;
        let hasMore = true;

        while (hasMore) {
          const response = await fetch(
            `/api/products/?page=${page}`,
            { cache: "no-store" }
          );

          if (!response.ok) {
            throw new Error("دریافت محصولات ناموفق بود.");
          }

          const data: ProductsResponse | Product[] =
            await response.json();

          if (Array.isArray(data)) {
            allProducts = [...allProducts, ...data];
            hasMore = false;
          } else {
            const results = data.results || [];

            allProducts = [...allProducts, ...results];

            hasMore =
              results.length > 0 &&
              allProducts.length < (data.count || 0);

            page += 1;
          }
        }

        const discountedProducts = allProducts
          .filter((product) => {
            const price = Number(product.price);
            const originalPrice = Number(product.original_price);

            return (
              product.is_active !== false &&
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

        if (!cancelled) {
          setProducts(discountedProducts);
        }
      } catch {
        if (!cancelled) {
          setError("دریافت محصولات با خطا مواجه شد. دوباره تلاش کن.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadProducts();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-[#f3eee6] px-4 py-6 text-[#252720] sm:px-8"
    >
      <div className="mx-auto max-w-[1400px]">
        <div className="mb-6 border-b border-[#ded6ca] pb-5">
          <Link
            href="/"
            className="mb-5 inline-flex rounded-lg border border-[#dedacb] bg-[#fbf9f4] px-3 py-2 text-xs font-bold text-[#526744] hover:bg-[#edf0e7]"
          >
            بازگشت به صفحه اصلی
          </Link>

          <p className="text-xs font-bold tracking-widest text-red-600">
            SPECIAL OFFERS
          </p>

          <h1 className="mt-2 text-2xl font-black sm:text-3xl">
            همه محصولات تخفیف‌دار نیهان
          </h1>

          <p className="mt-2 text-sm text-[#77766e]">
            تمام انتخاب‌هایی که با قیمت ویژه می‌تونی تهیه کنی.
          </p>
        </div>

        {loading && (
          <p className="py-16 text-center text-sm text-[#77766e]">
            در حال دریافت محصولات...
          </p>
        )}

        {!loading && error && (
          <p className="py-16 text-center text-sm text-red-600">
            {error}
          </p>
        )}

        {!loading && !error && products.length === 0 && (
          <div className="rounded-xl bg-[#fbf9f4] px-5 py-12 text-center">
            در حال حاضر محصول تخفیف‌داری وجود ندارد.
          </div>
        )}

        {!loading && !error && products.length > 0 && (
          <>
            <p className="mb-5 text-xs text-[#77766e]">
              {products.length.toLocaleString("fa-IR")} محصول تخفیف‌دار
            </p>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  showDiscount
                />
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
