
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

import ProductCard from "../components/products/ProductCard";
import type { Product } from "@/types/product";

type FavoriteItem = {
  id: number;
  product: number;
  product_details: Product;
};

export default function FavoritesPage() {
  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [removingIds, setRemovingIds] = useState<number[]>([]);

  const loadFavorites = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/favorites/", {
        cache: "no-store",
      });

      if (response.status === 401) {
        setError("برای مشاهده علاقه‌مندی‌ها ابتدا وارد حساب کاربری شوید.");
        setFavorites([]);
        return;
      }

      if (!response.ok) {
        throw new Error("دریافت علاقه‌مندی‌ها با خطا مواجه شد.");
      }

      const data = await response.json();

      const items: FavoriteItem[] = Array.isArray(data)
        ? data
        : data.results || [];

      setFavorites(items.filter((item) => item.product_details));
    } catch {
      setError("ارتباط با سرور برقرار نشد. دوباره تلاش کنید.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadFavorites();
    }, 0);

    return () => clearTimeout(timer);
  }, [loadFavorites]);

  async function removeFavorite(productId: number) {
    if (removingIds.includes(productId)) return;

    setRemovingIds((previous) => [...previous, productId]);

    try {
      const response = await fetch(`/api/favorites/${productId}/`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        alert(data?.detail || "حذف محصول انجام نشد.");
        return;
      }

      setFavorites((previous) =>
        previous.filter((item) => item.product !== productId)
      );
    } catch {
      alert("ارتباط با سرور برقرار نشد.");
    } finally {
      setRemovingIds((previous) =>
        previous.filter((id) => id !== productId)
      );
    }
  }

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-[#f3eee6] px-4 py-4 text-[#252720] sm:px-8 sm:py-5"
    >
      <div className="mx-auto max-w-[1400px]">
        {/* سربرگ صفحه */}
        <header className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#ded6ca] pb-4">
          <div>
            <h1 className="text-base font-black text-[#354832] sm:text-lg">
              علاقه‌مندی‌های من
            </h1>

            <p className="mt-1 text-[11px] text-[#858477]">
              محصولاتی که برای خرید بعدی ذخیره کرده‌ای
            </p>
          </div>

          <Link
            href="/"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-[#dedacb] bg-[#fbf9f4] px-3 py-2 text-xs font-bold text-[#526744] transition hover:border-[#87916b] hover:bg-[#edf0e7]"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="14"
              height="14"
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
            بازگشت به خانه
          </Link>
        </header>

        {loading ? (
          <div className="py-14 text-center text-xs text-[#77766e]">
            در حال دریافت علاقه‌مندی‌ها...
          </div>
        ) : error ? (
          <div className="rounded-xl border border-[#e2ded2] bg-[#fbf9f4] px-4 py-10 text-center">
            <p className="text-sm font-medium text-red-700" role="alert">
              {error}
            </p>

            <button
              type="button"
              onClick={loadFavorites}
              className="mt-4 rounded-lg border border-white/70 bg-[#71845d]/25 px-4 py-2 text-xs font-bold text-[#354832] shadow-sm backdrop-blur-md ring-1 ring-white/50 transition hover:bg-[#71845d]/35"
            >
              تلاش دوباره
            </button>

            {error.includes("وارد حساب") && (
              <div className="mt-4">
                <Link
                  href="/login"
                  className="text-xs font-bold text-[#526744] underline underline-offset-4"
                >
                  ورود به حساب کاربری
                </Link>
              </div>
            )}
          </div>
        ) : favorites.length === 0 ? (
          <div className="rounded-xl border border-[#e2ded2] bg-[#fbf9f4] px-4 py-10 text-center sm:py-12">
            <div className="mb-3 flex justify-center text-[#87916b]">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                className="h-12 w-12"
                aria-hidden="true"
              >
                <path d="M20.8 8.8c0 5.1-8.8 10.2-8.8 10.2S3.2 13.9 3.2 8.8A4.7 4.7 0 0 1 12 6.2a4.7 4.7 0 0 1 8.8 2.6Z" />
              </svg>
            </div>

            <h2 className="text-sm font-black text-[#354832]">
              هنوز محصولی ذخیره نکرده‌ای
            </h2>

            <p className="mt-2 text-xs text-[#77766e]">
              با انتخاب قلب محصولات، آن‌ها را به این صفحه اضافه کن.
            </p>

            <Link
              href="/products"
              className="mt-5 inline-flex items-center justify-center rounded-lg border border-white/70 bg-[#71845d]/25 px-5 py-2.5 text-xs font-bold text-[#354832] shadow-sm backdrop-blur-md ring-1 ring-white/50 transition hover:bg-[#71845d]/35"
            >
              مشاهده محصولات
            </Link>
          </div>
        ) : (
          <>
            <div className="mb-4 flex items-center justify-between">
              <p className="text-xs text-[#77766e]">
                <span className="font-black text-[#354832]">
                  {favorites.length.toLocaleString("fa-IR")}
                </span>{" "}
                محصول در علاقه‌مندی‌ها
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {favorites.map((item) => (
                <div key={item.id} className="flex flex-col gap-2">
                  <ProductCard product={item.product_details} />

                  <button
                    type="button"
                    disabled={removingIds.includes(item.product)}
                    onClick={() => removeFavorite(item.product)}
                    className="w-full rounded-lg border border-[#e6c9c4] bg-[#fbf9f4] py-2 text-[11px] font-bold text-[#a65f56] transition hover:border-[#c98b80] hover:bg-[#f7ece9] disabled:cursor-wait disabled:opacity-50"
                  >
                    {removingIds.includes(item.product)
                      ? "در حال حذف..."
                      : "حذف از علاقه‌مندی‌ها"}
                  </button>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
