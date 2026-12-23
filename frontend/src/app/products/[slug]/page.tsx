
"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import ProductGallery from "./components/ProductGallery";
import ProductInfo from "./components/ProductInfo";
import ProductTabs from "./components/ProductTabs";

type ProductVariant = {
  id: number;
  size?: string | null;
  color?: string | null;
  stock?: number;
  price?: string | number | null;
  final_price?: string | number | null;
};

type ProductImage = {
  id: number;
  image: string;
};

type Product = {
  id: number;
  name: string;
  slug?: string;
  category_name?: string;
  description?: string;
  price: string | number;
  stock: number;
  image?: string | null;
  images?: ProductImage[];
  is_active?: boolean;
  variants?: ProductVariant[];
  average_rating?: number;
  reviews_count?: number;
};

type ProductsResponse = {
  count?: number;
  next?: string | null;
  results?: Product[];
};

export default function ProductDetailsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug: rawSlug } = use(params);
  const slug = decodeURIComponent(rawSlug);

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadProduct() {
      try {
        setLoading(true);
        setError("");

        let page = 1;
        let found: Product | undefined;
        let hasMore = true;

        while (hasMore && !found) {
          const response = await fetch(
            `/api/products/?page=${page}`,
            { cache: "no-store" }
          );

          if (!response.ok) {
            throw new Error("دریافت محصولات ناموفق بود.");
          }

          const data: ProductsResponse | Product[] =
            await response.json();

          const products = Array.isArray(data)
            ? data
            : data.results || [];

          found = products.find(
            (item) => item.slug === slug
          );

          if (Array.isArray(data)) {
            hasMore = false;
          } else {
            hasMore = Boolean(data.next);
          }

          page++;

          if (cancelled) return;
        }

        if (cancelled) return;

        if (!found) {
          setProduct(null);
          setError("محصول موردنظر پیدا نشد.");
          return;
        }

        setProduct(found);
      } catch {
        if (!cancelled) {
          setError(
            "دریافت اطلاعات محصول ممکن نیست. اتصال سرور را بررسی کن."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadProduct();

    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (loading) {
    return (
      <main
        dir="rtl"
        className="min-h-screen bg-[#f3eee6] px-4 py-10 text-[#252720]"
      >
        <div className="mx-auto max-w-[1440px] animate-pulse">
          <div className="mb-6 flex justify-end">
            <div className="h-10 w-36 rounded-full bg-[#e2dbd0]" />
          </div>

          <div className="grid gap-8 lg:grid-cols-2">
            <div className="aspect-square max-w-[560px] rounded-3xl bg-[#e2dbd0]" />

            <div className="space-y-5 rounded-3xl bg-white p-6">
              <div className="h-9 w-2/3 rounded-lg bg-[#e2dbd0]" />
              <div className="h-6 w-1/3 rounded-lg bg-[#e2dbd0]" />
              <div className="h-20 rounded-2xl bg-[#e2dbd0]" />
              <div className="h-14 rounded-2xl bg-[#e2dbd0]" />
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (error || !product) {
    return (
      <main
        dir="rtl"
        className="flex min-h-screen items-center justify-center bg-[#f3eee6] px-5 text-[#252720]"
      >
        <div className="max-w-lg rounded-3xl bg-[#fbf9f5] p-8 text-center shadow-sm">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-[#e7e1d8] text-2xl">
            !
          </div>

          <h1 className="text-xl font-black">
            {error || "محصول پیدا نشد."}
          </h1>

          <Link
            href="/"
            className="mt-6 inline-flex rounded-full bg-[#292b25] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#85856a]"
          >
            بازگشت به فروشگاه
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-[#f3eee6] text-[#252720]"
    >
      <header className="mx-auto flex w-full max-w-[1440px] flex-row-reverse justify-end px-4 py-5 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="rounded-full border border-black/10 bg-white/70 px-5 py-2.5 text-xs font-bold transition hover:bg-white sm:text-sm"
        >
          بازگشت به فروشگاه
        </Link>
      </header>

      <section className="mx-auto w-full max-w-[1440px] px-4 pb-12 pt-2 sm:px-6 sm:pb-16 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-2 lg:gap-10">
          <div className="order-1 w-full min-w-0">
            <ProductGallery product={product} />
          </div>

          <div className="order-2 w-full min-w-0">
            <ProductInfo product={product} />
          </div>
        </div>

        <div className="mt-8 w-full border-0 pt-0 sm:mt-10">
          <ProductTabs
            productId={product.id}
            description={product.description}
          />
        </div>
      </section>
    </main>
  );
}
