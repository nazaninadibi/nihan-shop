
"use client";

import { useEffect, useState } from "react";

import HomeBanner from "./components/home/HomeBanner";
import CategorySection from "./components/home/CategorySection";
import LatestProducts from "./components/home/LatestProducts";
import BestSellingSection from "./components/home/BestSellingSection";
import SaleSection from "./components/home/SaleSection";
import PopularSection from "./components/home/PopularSection";
import StyleSection from "./components/home/StyleSection";

import type {
  Product,
  ProductsResponse,
  Category,
} from "@/types/product";

const FALLBACK_IMAGE = "/images/hero.png";

function formatPrice(value: number | string) {
  const amount = Number(value);

  if (!Number.isFinite(amount)) {
    return String(value);
  }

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

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categoryList, setCategoryList] = useState<Category[]>([]);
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

        // دریافت تمام صفحات محصولات، از جدیدترین به قدیمی‌ترین
        while (hasMore) {
          const response = await fetch(
            `/api/products/?page=${page}&ordering=-created_at`,
            { cache: "no-store" }
          );

          if (!response.ok) {
            throw new Error("دریافت محصولات با خطا مواجه شد.");
          }

          const data: ProductsResponse | Product[] =
            await response.json();

          const pageProducts = Array.isArray(data)
            ? data
            : data.results || [];

          allProducts = [...allProducts, ...pageProducts];

          if (Array.isArray(data) || !data.results || !data.results.length) {
            hasMore = false;
          } else {
            hasMore = allProducts.length < (data.count || 0);
            page += 1;
          }
        }

        const activeProducts = allProducts.filter(
          (product) => product.is_active !== false
        );

        if (!cancelled) {
          setProducts(activeProducts);
        }
      } catch {
        if (!cancelled) {
          setError(
            "دریافت محصولات امکان‌پذیر نیست. مطمئن شو سرور Django روشن است و مسیر API درست کار می‌کند."
          );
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

  useEffect(() => {
    let cancelled = false;

    async function loadCategories() {
      try {
        const response = await fetch("/api/products/categories/", {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("دریافت دسته‌بندی‌ها ناموفق بود.");
        }

        const data: Category[] = await response.json();

        if (!cancelled) {
          setCategoryList(data);
        }
      } catch (error) {
        console.error("خطا در دریافت دسته‌بندی‌ها:", error);
      }
    }

    loadCategories();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main
      dir="rtl"
      className="min-h-screen overflow-hidden bg-[#f3eee6] text-[#252720]"
    >
      <HomeBanner />

      <CategorySection
        categories={categoryList}
        getProductImage={getProductImage}
      />

      <BestSellingSection products={products} />

      <LatestProducts
        products={products}
        loading={loading}
        error={error}
        formatPrice={formatPrice}
      />

      <SaleSection
        products={products}
        loading={loading}
        error={error}
      />

      <PopularSection />

      <StyleSection />
    </main>
  );
}
