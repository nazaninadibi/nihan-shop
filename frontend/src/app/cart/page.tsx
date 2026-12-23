
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";

type CartItem = {
  id: number;
  product: number;
  product_name: string;
  product_image: string | null;
  variant: number | null;
  variant_size: string | null;
  variant_color: string | null;
  product_price: string | number;
  quantity: number;
  total_price: string | number;
};

type CartData = {
  id: number;
  items: CartItem[];
  total_price: string | number;
};

function formatPrice(value: string | number) {
  return Number(value).toLocaleString("fa-IR");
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

function notifyCartChanged() {
  window.dispatchEvent(new Event("cart-changed"));
}

export default function CartPage() {
  const [cart, setCart] = useState<CartData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [busyItemId, setBusyItemId] = useState<number | null>(null);

  async function loadCart() {
    const response = await fetch("/api/cart/", {
      method: "GET",
      cache: "no-store",
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.detail || data.error || "دریافت سبد خرید با خطا مواجه شد."
      );
    }

    setCart(data);
  }

  useEffect(() => {
    let cancelled = false;

    async function initialLoad() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch("/api/cart/", {
          method: "GET",
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.detail || data.error || "دریافت سبد خرید با خطا مواجه شد."
          );
        }

        if (!cancelled) {
          setCart(data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "ارتباط با سرور برقرار نشد."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    initialLoad();

    return () => {
      cancelled = true;
    };
  }, []);

  async function updateQuantity(item: CartItem, newQuantity: number) {
    if (newQuantity < 1 || busyItemId !== null) return;

    try {
      setBusyItemId(item.id);
      setActionError("");

      const response = await fetch(`/api/cart/items/${item.id}/`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ quantity: newQuantity }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || data.error || "تغییر تعداد محصول انجام نشد."
        );
      }

      await loadCart();
      notifyCartChanged();
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "ارتباط با سرور برقرار نشد."
      );
    } finally {
      setBusyItemId(null);
    }
  }

  async function removeItem(itemId: number) {
    if (busyItemId !== null) return;

    try {
      setBusyItemId(itemId);
      setActionError("");

      const response = await fetch(`/api/cart/items/${itemId}/`, {
        method: "DELETE",
      });

      if (!response.ok) {
        let message = "حذف محصول انجام نشد.";

        try {
          const data = await response.json();
          message = data.detail || data.error || message;
        } catch {}

        throw new Error(message);
      }

      await loadCart();
      notifyCartChanged();
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "ارتباط با سرور برقرار نشد."
      );
    } finally {
      setBusyItemId(null);
    }
  }

  const hasItems = Boolean(cart && cart.items.length > 0);

  const totalQuantity =
    cart?.items.reduce((sum, item) => sum + item.quantity, 0) ?? 0;

  return (
    <main
      dir="rtl"
      className={`min-h-screen bg-[#f5f2eb] px-4 py-6 text-[#263b2b] sm:px-8 sm:py-8 ${
        hasItems ? "pb-36 sm:pb-32" : ""
      }`}
    >
      <div className="mx-auto max-w-[1100px]">
        <header className="mb-7 overflow-hidden rounded-3xl border border-[#e8e5dc] bg-white shadow-sm">
          <div className="flex flex-col gap-5 p-5 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-medium text-[#929586] sm:text-sm">
                <Link
                  href="/"
                  className="transition hover:text-[#526b42]"
                >
                  فروشگاه نیهان
                </Link>
                <span>/</span>
                <span className="font-bold text-[#526b42]">سبد خرید</span>
              </div>

              <Link
                href="/products"
                className="inline-flex items-center gap-2 rounded-xl border border-[#e4e8dd] bg-[#f8f9f5] px-3 py-2 text-xs font-bold text-[#526b42] transition hover:border-[#71845d] hover:bg-[#eef1e8] sm:text-sm"
              >
                <span>بازگشت به فروشگاه</span>
                <span aria-hidden="true">←</span>
              </Link>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#eef1e8] text-2xl text-[#526b42]">
                🛍️
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-3">
                  <h1 className="text-2xl font-black text-[#263b2b] sm:text-3xl">
                    سبد خرید شما
                  </h1>

                  {hasItems && (
                    <span className="rounded-lg bg-[#eef1e8] px-3 py-1 text-xs font-bold text-[#526b42]">
                      {formatPrice(totalQuantity)} محصول
                    </span>
                  )}
                </div>

                <p className="mt-2 text-xs leading-6 text-[#858a7b] sm:text-sm">
                  محصولات انتخاب‌شده‌ات را بررسی کن و خریدت را ادامه بده.
                </p>
              </div>
            </div>
          </div>
        </header>

        {loading ? (
          <div className="rounded-3xl bg-white py-24 text-center shadow-sm">
            <p className="text-sm font-semibold text-[#777d6b]">
              در حال دریافت سبد خرید...
            </p>
          </div>
        ) : error ? (
          <div className="rounded-3xl bg-white px-5 py-20 text-center shadow-sm">
            <p className="text-sm font-bold text-red-700">{error}</p>

            <Link
              href="/login"
              className="mt-5 inline-block text-sm font-bold text-[#526b42]"
            >
              ورود به حساب کاربری
            </Link>
          </div>
        ) : !cart || cart.items.length === 0 ? (
          <div className="rounded-3xl border border-[#e8e5dc] bg-white px-5 py-20 text-center shadow-sm">
            <div className="mb-5 text-5xl">🛍️</div>

            <h2 className="text-xl font-black text-[#263b2b]">
              سبد خرید شما خالی است
            </h2>

            <p className="mt-3 text-sm text-[#858a7b]">
              هنوز محصولی به سبد خریدت اضافه نکرده‌ای.
            </p>

            <Link
              href="/products"
              className="mt-7 inline-flex rounded-xl bg-[#526b42] px-8 py-3 text-sm font-bold text-white transition hover:bg-[#405535]"
            >
              مشاهده محصولات
            </Link>
          </div>
        ) : (
          <>
            {actionError && (
              <p className="mb-5 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
                {actionError}
              </p>
            )}

            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {cart.items.map((item) => {
                const isBusy = busyItemId === item.id;

                return (
                  <article
                    key={item.id}
                    className="flex flex-col overflow-hidden rounded-2xl border border-[#e8e5dc] bg-white p-4 shadow-sm transition hover:shadow-md"
                  >
                    <div className="flex items-start gap-4">
                      <div className="relative h-28 w-24 shrink-0 overflow-hidden rounded-xl bg-[#f3f0e9] sm:h-32 sm:w-28">
                        <Image
                          src={getProductImage(item.product_image)}
                          alt={item.product_name}
                          fill
                          sizes="(max-width: 640px) 96px, 112px"
                          unoptimized
                          className="object-cover"
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <h2 className="line-clamp-2 text-sm font-black leading-7 text-[#263b2b] sm:text-base">
                          {item.product_name}
                        </h2>

                        {(item.variant_color || item.variant_size) && (
                          <div className="mt-3 flex flex-wrap gap-2 text-xs text-[#858a7b]">
                            {item.variant_color && (
                              <span className="rounded-lg bg-[#f5f4ef] px-2 py-1">
                                رنگ: {item.variant_color}
                              </span>
                            )}

                            {item.variant_size && (
                              <span className="rounded-lg bg-[#f5f4ef] px-2 py-1">
                                سایز: {item.variant_size}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="mt-auto border-t border-[#eeeae2] pt-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3 rounded-xl bg-[#f5f4ef] p-1">
                          <button
                            type="button"
                            disabled={isBusy || busyItemId !== null}
                            onClick={() =>
                              updateQuantity(item, item.quantity + 1)
                            }
                            className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-lg font-bold text-[#526b42] shadow-sm transition hover:bg-[#eaf0e4] disabled:opacity-50"
                          >
                            +
                          </button>

                          <span className="min-w-6 text-center text-sm font-black text-[#263b2b]">
                            {formatPrice(item.quantity)}
                          </span>

                          <button
                            type="button"
                            disabled={
                              isBusy ||
                              busyItemId !== null ||
                              item.quantity <= 1
                            }
                            onClick={() =>
                              updateQuantity(item, item.quantity - 1)
                            }
                            className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-lg font-bold text-[#526b42] shadow-sm transition hover:bg-[#eaf0e4] disabled:opacity-50"
                          >
                            −
                          </button>
                        </div>

                        <span className="text-sm font-black text-[#354832]">
                          {formatPrice(item.total_price)} تومان
                        </span>
                      </div>

                      <button
                        type="button"
                        disabled={isBusy || busyItemId !== null}
                        onClick={() => removeItem(item.id)}
                        className="mt-4 text-xs font-bold text-[#b65c55] transition hover:text-red-700 disabled:opacity-50"
                      >
                        {isBusy ? "در حال انجام..." : "حذف محصول"}
                      </button>
                    </div>
                  </article>
                );
              })}
            </section>
          </>
        )}
      </div>

      {hasItems && (
        <div className="fixed inset-x-0 bottom-0 z-50 border-t border-[#e8e8e2] bg-white shadow-[0_-8px_30px_rgba(38,59,43,0.08)]">
          <div className="flex w-full flex-row items-center justify-between gap-2 px-2 py-2.5 sm:gap-4 sm:px-0 sm:py-4">
            {/* مبلغ نهایی در سمت راست */}
            <div className="min-w-0 pr-1 text-right sm:pr-6">
              <div className="flex items-baseline gap-1 whitespace-nowrap sm:gap-2">
                <span className="text-[11px] font-black text-[#354832] sm:text-lg">
                  قیمت نهایی:
                </span>

                <span className="text-sm font-black tracking-tight tabular-nums text-[#263b2b] sm:text-2xl">
                  {formatPrice(cart!.total_price)}
                </span>

                <span className="text-[9px] font-bold text-[#71845d] sm:text-sm">
                  تومان
                </span>
              </div>

              <p className="mt-1 text-[9px] text-[#929286] sm:text-[10px]">
                {formatPrice(totalQuantity)} عدد محصول
              </p>
            </div>

            {/* دکمه ادامه خرید در سمت چپ */}
            <Link
              href="/checkout"
              className="group ml-1 inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#526b42] px-3 py-2.5 text-[11px] font-black text-white shadow-[0_5px_15px_rgba(82,107,66,0.2)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#405535] hover:shadow-[0_8px_20px_rgba(82,107,66,0.28)] sm:ml-6 sm:gap-3 sm:px-8 sm:py-4 sm:text-sm"
            >
              <span className="text-white">ادامه فرایند خرید</span>

              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/15 transition-all duration-300 group-hover:bg-white/25 sm:h-7 sm:w-7">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-4 w-4 text-white transition-transform duration-300 group-hover:-translate-x-1"
                  aria-hidden="true"
                >
                  <path
                    d="M19 12H5M5 12L11 6M5 12L11 18"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </Link>
          </div>
        </div>
      )}
    </main>
  );
}
