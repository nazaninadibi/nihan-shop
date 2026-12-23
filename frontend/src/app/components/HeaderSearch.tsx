
"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import type { FormEvent } from "react";
import type { Product, ProductsResponse } from "@/types/product";

function SearchIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      className="h-5 w-5 shrink-0"
    >
      <circle cx="10.8" cy="10.8" r="6.8" />
      <path d="m16 16 4 4" />
    </svg>
  );
}

function formatPrice(value: number | string) {
  const amount = Number(value);

  return Number.isFinite(amount)
    ? new Intl.NumberFormat("fa-IR").format(amount)
    : String(value);
}

function getProductImage(image?: string | null) {
  if (!image) return "/images/hero.png";

  if (image.startsWith("http://") || image.startsWith("https://")) {
    return image;
  }

  const backendUrl =
    process.env.NEXT_PUBLIC_DJANGO_API_URL || "http://127.0.0.1:8000";

  return `${backendUrl}${image.startsWith("/") ? "" : "/"}${image}`;
}

export default function HeaderSearch({
  mobile = false,
  onSearch,
}: {
  mobile?: boolean;
  onSearch?: () => void;
}) {
  const router = useRouter();
  const wrapperRef = useRef<HTMLDivElement>(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const value = searchTerm.trim();

    if (value.length < 2) {
      return;
    }

    let cancelled = false;

    const timer = setTimeout(async () => {
      try {
        setLoading(true);

        const response = await fetch(
          `/api/products/?search=${encodeURIComponent(value)}`,
          { cache: "no-store" }
        );

        if (!response.ok) {
          throw new Error("Search failed");
        }

        const data: ProductsResponse = await response.json();

        if (!cancelled) {
          setProducts((data.results || []).slice(0, 5));
          setOpen(true);
        }
      } catch {
        if (!cancelled) {
          setProducts([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [searchTerm]);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  function goToSearchResults() {
    const value = searchTerm.trim();

    if (!value) return;

    setOpen(false);
    onSearch?.();

    router.push(`/products?search=${encodeURIComponent(value)}`);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    goToSearchResults();
  }

  function clearSearch() {
    setSearchTerm("");
    setProducts([]);
    setLoading(false);
    setOpen(false);
  }

  function openProduct(product: Product) {
    setOpen(false);
    onSearch?.();

    router.push(
      `/products/${encodeURIComponent(product.slug || String(product.id))}`
    );
  }

  return (
    <div
      ref={wrapperRef}
      className={`relative ${mobile ? "w-full" : "w-[260px] xl:w-[340px]"}`}
    >
      <form
        onSubmit={handleSubmit}
        role="search"
        className={`flex items-center gap-2 rounded-full border border-[#e3d9ca] bg-white px-4 transition focus-within:border-[#687f45] focus-within:ring-2 focus-within:ring-[#687f45]/10 ${
          mobile ? "h-12" : "h-10"
        }`}
      >
        <SearchIcon />

        <input
          type="search"
          value={searchTerm}
          onFocus={() => {
            if (searchTerm.trim().length >= 2) {
              setOpen(true);
            }
          }}
          onChange={(event) => {
            const value = event.target.value;

            setSearchTerm(value);
            setOpen(true);

            if (value.trim().length < 2) {
              setProducts([]);
              setLoading(false);
            }
          }}
          placeholder="جست‌وجوی محصولات..."
          aria-label="جست‌وجوی محصولات"
          autoComplete="off"
          className={`min-w-0 flex-1 appearance-none bg-transparent text-[#252720] outline-none placeholder:text-[#aaa69d] [&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden [&::-webkit-search-results-button]:hidden [&::-webkit-search-results-decoration]:hidden ${
            mobile ? "text-sm" : "text-[13px]"
          }`}
        />

        {searchTerm && (
          <button
            type="button"
            onClick={clearSearch}
            aria-label="پاک کردن جست‌وجو"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-black/45 transition hover:bg-black/5 hover:text-black/75"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              className="h-4 w-4"
            >
              <path d="m6 6 12 12M18 6 6 18" />
            </svg>
          </button>
        )}
      </form>

      {open && searchTerm.trim().length >= 2 && (
        <div className="absolute right-0 top-full z-[100] mt-2 max-h-[390px] w-full min-w-[280px] overflow-y-auto rounded-2xl border border-[#e7dfd2] bg-white p-2 shadow-xl">
          {loading ? (
            <p className="py-5 text-center text-xs text-[#77766e]">
              در حال جست‌وجو...
            </p>
          ) : products.length > 0 ? (
            <>
              <p className="px-3 py-2 text-xs font-bold text-[#77766e]">
                محصولات پیشنهادی
              </p>

              {products.map((product) => (
                <button
                  key={product.id}
                  type="button"
                  onClick={() => openProduct(product)}
                  className="flex w-full items-center gap-3 rounded-xl p-2 text-right transition hover:bg-[#f5f0e7]"
                >
                  <Image
                    src={getProductImage(product.image)}
                    alt={product.name}
                    width={48}
                    height={56}
                    unoptimized
                    className="h-14 w-12 shrink-0 rounded-lg bg-[#f0ece5] object-cover"
                  />

                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-bold text-[#252720]">
                      {product.name}
                    </span>

                    <span className="mt-1 block text-xs text-[#77766e]">
                      {formatPrice(product.price)} تومان
                    </span>
                  </span>
                </button>
              ))}

              <button
                type="button"
                onClick={goToSearchResults}
                className="mt-1 w-full rounded-xl border-t border-[#eee7dc] py-3 text-center text-xs font-bold text-[#355b3d] transition hover:bg-[#f5f0e7]"
              >
                مشاهده همه نتایج جست‌وجو
              </button>
            </>
          ) : (
            <p className="py-5 text-center text-xs text-[#77766e]">
              محصولی با این عبارت پیدا نشد.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
