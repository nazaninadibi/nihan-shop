
"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

import type {
  Category,
  Product,
  ProductsResponse,
} from "@/types/product";

import CategoryHeader from "./components/CategoryHeader";
import CategoryToolbar from "./components/CategoryToolbar";
import CategorySort, {
  type SortOption,
} from "./components/CategorySort";
import SubcategoryFilter from "./components/SubcategoryFilter";
import CategoryProductGrid from "./components/CategoryProductGrid";
import CategoryEmptyState from "./components/CategoryEmptyState";
import CategoryLoading from "./components/CategoryLoading";

import {
  formatPrice,
  getProductImage,
  sortSubcategories,
} from "./utils/categoryHelpers";

const orderingValues: Record<SortOption, string> = {
  selected: "-average_rating",
  bestselling: "-sales_count",
  newest: "-created_at",
  cheapest: "price",
  expensive: "-price",
};

export default function CategoryPage() {
  const params = useParams();
  const slug = params.slug as string;

  const [category, setCategory] = useState<Category | null>(null);
  const [subcategories, setSubcategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedCategorySlug, setSelectedCategorySlug] =
    useState("all");

  const [selectedSort, setSelectedSort] =
    useState<SortOption>("selected");

  const [appliedSort, setAppliedSort] =
    useState<SortOption>("selected");

  const [discountOnly, setDiscountOnly] = useState(false);
  const [appliedDiscountOnly, setAppliedDiscountOnly] =
    useState(false);

  useEffect(() => {
    if (!slug) return;

    async function loadCategoryPage() {
      try {
        setLoading(true);
        setError("");

        const query = new URLSearchParams({
          category: slug,
          ordering: orderingValues[appliedSort],
        });

        const [categoriesResponse, productsResponse] =
          await Promise.all([
            fetch("/api/products/categories/"),
            fetch(`/api/products/?${query.toString()}`),
          ]);

        if (!categoriesResponse.ok || !productsResponse.ok) {
          throw new Error("دریافت اطلاعات با خطا مواجه شد.");
        }

        const categoriesData: Category[] =
          await categoriesResponse.json();

        const productsData: ProductsResponse =
          await productsResponse.json();

        const foundCategory = categoriesData.find(
          (item) => item.slug === slug
        );

        if (!foundCategory) {
          setError("دسته‌بندی موردنظر پیدا نشد.");
          return;
        }

        setCategory(foundCategory);

        setSubcategories(
          sortSubcategories(foundCategory.children || [])
        );

        setProducts(productsData.results || []);
        setSelectedCategorySlug("all");
      } catch {
        setError(
          "ارتباط با سرور برقرار نشد. لطفاً دوباره تلاش کن."
        );
      } finally {
        setLoading(false);
      }
    }

    loadCategoryPage();
  }, [slug, appliedSort]);

  async function selectCategory(categorySlug: string) {
    if (!category || categorySlug === selectedCategorySlug) {
      return;
    }

    try {
      setLoading(true);
      setError("");

      const query = new URLSearchParams({
        category:
          categorySlug === "all" ? category.slug : categorySlug,
        ordering: orderingValues[appliedSort],
      });

      const response = await fetch(
        `/api/products/?${query.toString()}`
      );

      if (!response.ok) {
        throw new Error("دریافت محصولات ناموفق بود.");
      }

      const data: ProductsResponse = await response.json();

      setProducts(data.results || []);
      setSelectedCategorySlug(categorySlug);
    } catch {
      setError(
        "دریافت محصولات با خطا مواجه شد. دوباره تلاش کن."
      );
    } finally {
      setLoading(false);
    }
  }

  function applySorting() {
    setAppliedSort(selectedSort);
    setAppliedDiscountOnly(discountOnly);
  }

  const displayedProducts = appliedDiscountOnly
    ? products.filter((product) => {
        const price = Number(product.price);
        const originalPrice = Number(product.original_price);

        return (
          Number.isFinite(price) &&
          Number.isFinite(originalPrice) &&
          price > 0 &&
          originalPrice > price
        );
      })
    : products;

  return (
    <main
      dir="rtl"
      className="min-h-screen bg-[#f3eee6] px-4 pb-10 pt-3 text-[#252720] sm:px-8"
    >
      <div className="mx-auto max-w-[1400px]">
        {loading && !category ? (
          <CategoryLoading />
        ) : error && !category ? (
          <div
            className="py-24 text-center text-red-700"
            role="alert"
          >
            {error}
          </div>
        ) : (
          <>
            <div className="mb-6 flex flex-col items-start justify-between gap-4 lg:flex-row lg:items-center">
              <div className="order-2 w-full min-w-0 lg:order-1 lg:flex-1">
                {!loading && !error && (
                  <CategoryToolbar productCount={displayedProducts.length}>
                    <CategorySort
                      selectedSort={selectedSort}
                      onSortChange={setSelectedSort}
                      onApply={applySorting}
                      discountOnly={discountOnly}
                      onDiscountChange={setDiscountOnly}
                    />

                    <SubcategoryFilter
                      subcategories={subcategories}
                      selectedCategorySlug={selectedCategorySlug}
                      onSelect={selectCategory}
                    />
                  </CategoryToolbar>
                )}
              </div>

              <div className="order-1 lg:order-2 lg:ml-auto">
                <CategoryHeader />
              </div>
            </div>

            {loading ? (
              <CategoryLoading />
            ) : error ? (
              <div
                className="py-16 text-center text-red-700"
                role="alert"
              >
                {error}
              </div>
            ) : (
              <section className="mt-3">
                {displayedProducts.length === 0 ? (
                  <CategoryEmptyState />
                ) : (
                  <CategoryProductGrid
                    products={displayedProducts}
                    getProductImage={getProductImage}
                    formatPrice={formatPrice}
                  />
                )}
              </section>
            )}
          </>
        )}
      </div>
    </main>
  );
}
