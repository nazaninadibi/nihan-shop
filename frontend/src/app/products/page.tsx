
"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

import type { Product, ProductsResponse } from "@/types/product";

import ProductCard from "../components/products/ProductCard";
import ProductSort, {
  type SortOption,
} from "../components/products/ProductSort";
import ProductCategoryFilter from "../components/products/ProductCategoryFilter";

const API_PAGE_SIZE = 12;

const categories = ["لباس", "کیف", "کفش", "اکسسوری"];

const orderingValues: Record<SortOption, string> = {
  selected: "-average_rating",
  bestselling: "-sales_count",
  newest: "-created_at",
  cheapest: "price",
  expensive: "-price",
};

function ProductsContent() {
  const searchParams = useSearchParams();

  const searchTerm = searchParams.get("search")?.trim() || "";
  const sortParam = searchParams.get("sort");

  const initialSort: SortOption =
    sortParam === "bestselling" ? "bestselling" : "selected";

  const [products, setProducts] = useState<Product[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const [selectedSort, setSelectedSort] =
    useState<SortOption>(initialSort);

  const [appliedSort, setAppliedSort] =
    useState<SortOption>(initialSort);

  const [selectedCategory, setSelectedCategory] =
    useState("all");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      const nextSort: SortOption =
        sortParam === "bestselling" ? "bestselling" : "selected";

      setSelectedSort(nextSort);
      setAppliedSort(nextSort);
      setCurrentPage(1);
    }, 0);

    return () => clearTimeout(timer);
  }, [sortParam]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setCurrentPage(1);
    }, 0);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    let cancelled = false;

    async function loadProducts() {
      try {
        setLoading(true);
        setError("");

        const query = new URLSearchParams({
          page: String(currentPage),
          ordering: orderingValues[appliedSort],
        });

        if (searchTerm) {
          query.set("search", searchTerm);
        }

        if (selectedCategory !== "all") {
          query.set("category_name", selectedCategory);
        }

        const response = await fetch(
          `/api/products/?${query.toString()}`,
          { cache: "no-store" }
        );

        if (!response.ok) {
          throw new Error("دریافت محصولات با خطا مواجه شد.");
        }

        const data: ProductsResponse = await response.json();

        if (!cancelled) {
          setProducts(data.results || []);
          setTotalCount(data.count || 0);
        }
      } catch {
        if (!cancelled) {
          setError("ارتباط با سرور برقرار نشد. دوباره تلاش کن.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadProducts();

    return () => {
      cancelled = true;
    };
  }, [
    currentPage,
    appliedSort,
    selectedCategory,
    searchTerm,
  ]);

  function applySorting() {
    setCurrentPage(1);
    setAppliedSort(selectedSort);
  }

  function handleCategoryChange(category: string) {
    setCurrentPage(1);
    setSelectedCategory(category);
  }

  const totalPages = Math.ceil(totalCount / API_PAGE_SIZE);

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-[#f3eee6] px-4 py-4 text-[#252720] sm:px-8 sm:py-5"
    >
      <div className="mx-auto max-w-[1400px]">
        <header className="mb-5 flex flex-wrap items-start justify-between gap-x-5 gap-y-3 border-b border-[#ded6ca] pb-4">
          <div className="order-last flex shrink-0 flex-col items-start gap-2">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#dedacb] bg-[#fbf9f4] px-3 py-2 text-xs font-bold text-[#526744] transition hover:border-[#87916b] hover:bg-[#edf0e7]"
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

            <span className="pr-1 text-[11px] text-[#77766e]">
              {totalCount.toLocaleString("fa-IR")} محصول
            </span>
          </div>

          <div className="order-first flex min-w-0 flex-1 flex-wrap items-center justify-start gap-2">
            <ProductSort
              selectedSort={selectedSort}
              onSortChange={setSelectedSort}
              onApply={applySorting}
            />

            <ProductCategoryFilter
              categories={categories}
              selectedCategory={selectedCategory}
              onCategoryChange={handleCategoryChange}
            />
          </div>
        </header>

        <div className="mb-4">
          <h1 className="text-sm font-black text-[#354832] sm:text-base">
            {searchTerm
              ? `نتایج جست‌وجوی «${searchTerm}»`
              : "همه محصولات نیهان"}
          </h1>

          {searchTerm && (
            <p className="mt-1 text-[11px] text-[#858477]">
              محصولات مرتبط با عبارت جست‌وجوشده
            </p>
          )}
        </div>

        {loading ? (
          <p className="py-16 text-center text-sm text-[#77766e]">
            در حال دریافت محصولات...
          </p>
        ) : error ? (
          <p
            className="py-16 text-center text-sm text-red-700"
            role="alert"
          >
            {error}
          </p>
        ) : products.length === 0 ? (
          <div className="rounded-xl border border-[#e2ded2] bg-[#fbf9f4] px-4 py-10 text-center">
            <p className="text-sm font-bold text-[#354832]">
              {searchTerm
                ? "محصولی با این عبارت پیدا نشد."
                : "محصولی برای نمایش وجود ندارد."}
            </p>
            <p className="mt-2 text-xs text-[#888779]">
              عبارت جست‌وجو یا دسته‌بندی انتخاب‌شده را تغییر بده.
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="mt-8 flex items-center justify-center gap-3">
                <button
                  disabled={currentPage === 1}
                  onClick={() =>
                    setCurrentPage((page) => page - 1)
                  }
                  className="rounded-lg border border-[#d8d2c5] bg-[#fbf9f4] px-3.5 py-2 text-xs font-bold text-[#354832] transition hover:bg-[#edf0e7] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  قبلی
                </button>

                <span className="text-xs text-[#77766e]">
                  صفحه {currentPage.toLocaleString("fa-IR")} از{" "}
                  {totalPages.toLocaleString("fa-IR")}
                </span>

                <button
                  disabled={currentPage === totalPages}
                  onClick={() =>
                    setCurrentPage((page) => page + 1)
                  }
                  className="rounded-lg border border-[#d8d2c5] bg-[#fbf9f4] px-3.5 py-2 text-xs font-bold text-[#354832] transition hover:bg-[#edf0e7] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  بعدی
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <main
          dir="rtl"
          className="min-h-screen bg-[#f3eee6] p-10 text-center text-sm text-[#77766e]"
        >
          در حال بارگذاری صفحه محصولات...
        </main>
      }
    >
      <ProductsContent />
    </Suspense>
  );
}
