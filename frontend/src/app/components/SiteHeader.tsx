
"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import type { Category } from "@/types/product";
import HeaderSearch from "./HeaderSearch";

type CartItem = {
  id: number;
  quantity: number;
};

type CartData = {
  items: CartItem[];
};

function HeartIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-5 w-5 sm:h-6 sm:w-6">
      <path d="M20.8 8.8c0 5.1-8.8 10.2-8.8 10.2S3.2 13.9 3.2 8.8A4.7 4.7 0 0 1 12 6.2a4.7 4.7 0 0 1 8.8 2.6Z" />
    </svg>
  );
}

function BagIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-5 w-5 sm:h-6 sm:w-6">
      <path d="M5 8h14l1 13H4L5 8Z" />
      <path d="M9 9V6a3 3 0 0 1 6 0v3" />
    </svg>
  );
}

function UserIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-5 w-5 sm:h-6 sm:w-6">
      <circle cx="12" cy="8" r="4" />
      <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5 sm:h-6 sm:w-6">
      <circle cx="10.8" cy="10.8" r="6.8" />
      <path d="m16 16 4 4" />
    </svg>
  );
}

function ChevronIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4">
      <path d="m7 10 5 5 5-5" />
    </svg>
  );
}

function LogoutArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-1">
      <path d="M9 5H5v14h4" />
      <path d="M13 8l4 4-4 4M17 12H9" />
    </svg>
  );
}

export default function SiteHeader() {
  const router = useRouter();

  const [categories, setCategories] = useState<Category[]>([]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [openMobileCategory, setOpenMobileCategory] = useState<number | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [cartCount, setCartCount] = useState(0);

  const cartRequestId = useRef(0);

  useEffect(() => {
    let cancelled = false;

    async function loadCategories() {
      try {
        const response = await fetch("/api/products/categories/", {
          cache: "no-store",
        });

        if (!response.ok) return;

        const data: Category[] = await response.json();

        if (!cancelled) {
          setCategories(data.filter((category) => category.parent === null));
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

  useEffect(() => {
    let cancelled = false;
    const requestIdRef = cartRequestId;

    async function refreshHeaderData() {
      const currentRequestId = ++requestIdRef.current;

      try {
        const authResponse = await fetch("/api/accounts/me", {
          method: "GET",
          cache: "no-store",
        });

        if (cancelled || currentRequestId !== requestIdRef.current) return;

        if (!authResponse.ok) {
          setIsLoggedIn(false);
          setCartCount(0);
          return;
        }

        setIsLoggedIn(true);

        const cartResponse = await fetch("/api/cart/", {
          method: "GET",
          cache: "no-store",
        });

        if (cancelled || currentRequestId !== requestIdRef.current) return;
        if (!cartResponse.ok) return;

        const data: CartData = await cartResponse.json();

        const totalCount = Array.isArray(data.items)
          ? data.items.reduce((sum, item) => {
              const quantity = Number(item.quantity);
              return sum + (
                Number.isFinite(quantity) && quantity > 0 ? quantity : 0
              );
            }, 0)
          : 0;

        if (!cancelled && currentRequestId === requestIdRef.current) {
          setCartCount(totalCount);
        }
      } catch (error) {
        console.error("خطا در به‌روزرسانی هدر:", error);
      }
    }

    const handleCartChange = () => refreshHeaderData();
    const handleAuthChange = () => refreshHeaderData();
    const handleFocus = () => refreshHeaderData();

    refreshHeaderData();

    window.addEventListener("cart-changed", handleCartChange);
    window.addEventListener("auth-changed", handleAuthChange);
    window.addEventListener("focus", handleFocus);

    return () => {
      cancelled = true;
      requestIdRef.current++;

      window.removeEventListener("cart-changed", handleCartChange);
      window.removeEventListener("auth-changed", handleAuthChange);
      window.removeEventListener("focus", handleFocus);
    };
  }, []);

  function closeMobileMenu() {
    setMobileMenuOpen(false);
    setOpenMobileCategory(null);
  }

  function closeMobileSearch() {
    setMobileSearchOpen(false);
  }

  async function handleLogout() {
    if (isLoggingOut) return;

    setIsLoggingOut(true);

    try {
      const response = await fetch("/api/accounts/logout", {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("خروج ناموفق بود.");
      }

      setIsLoggedIn(false);
      setCartCount(0);
      closeMobileMenu();
      closeMobileSearch();

      window.dispatchEvent(new Event("auth-changed"));
      window.dispatchEvent(new Event("cart-changed"));

      router.replace("/login");
      router.refresh();
    } catch (error) {
      console.error("خطا در خروج:", error);
      alert("خروج از حساب انجام نشد. دوباره تلاش کنید.");
    } finally {
      setIsLoggingOut(false);
    }
  }

  const formattedCartCount =
    cartCount > 99 ? "۹۹+" : cartCount.toLocaleString("fa-IR");

  const iconButtonClass =
    "group relative flex h-9 w-9 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-full text-[#252720] transition duration-200 hover:bg-[#eae3d7] hover:text-[#355b3d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#687f45]";

  const tooltipClass =
    "pointer-events-none absolute left-1/2 top-full z-[60] mt-2 -translate-x-1/2 translate-y-1 whitespace-nowrap rounded-md bg-[#30322b] px-3 py-1.5 text-[11px] font-medium text-[#FAF8F5] opacity-0 shadow-md transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100";

  return (
    <div className="sticky top-0 z-50 w-full font-[var(--font-vazirmatn)]">
      {/* نوار اطلاع‌رسانی */}
      <div className="flex min-h-9 w-full items-center justify-center bg-[#355b3d] px-3 text-[#FAF8F5] sm:min-h-10">
        <p className="text-center text-base font-bold sm:text-lg">
          ارسال رایگان برای سفارش‌های بالای ۳ میلیون تومان
        </p>
      </div>

      <header
        dir="rtl"
        className="relative z-20 w-full border-b border-[#e7dfd2] bg-[#f5f0e7] text-[#252720]"
      >
        <div className="mx-auto flex min-h-[100px] w-full max-w-[1700px] items-center justify-between gap-3 px-3 py-2 sm:px-6 lg:px-8">

          {/* سمت راست: لوگو و منوی موبایل */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              aria-label="باز کردن منو"
              aria-expanded={mobileMenuOpen}
              onClick={() => {
                setMobileMenuOpen((open) => !open);
                setMobileSearchOpen(false);
              }}
              className="rounded-full p-2 transition hover:bg-[#eae3d7] lg:hidden"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5 sm:h-6 sm:w-6">
                {mobileMenuOpen ? (
                  <path d="m6 6 12 12M18 6 6 18" />
                ) : (
                  <path d="M4 7h16M4 12h16M4 17h16" />
                )}
              </svg>
            </button>

            <Link
              href="/"
              onClick={closeMobileMenu}
              aria-label="صفحه اصلی نیهان"
              className="flex shrink-0 items-center"
            >
              <Image
                src="/nihan-logo.png"
                alt="لوگوی نیهان"
                width={220}
                height={110}
                priority
                className="h-[44px] w-[88px] object-contain transition-transform duration-200 hover:scale-105 sm:h-[72px] sm:w-[144px] lg:h-[84px] lg:w-[168px]"
              />
            </Link>
          </div>

          {/* منوی اصلی دسکتاپ */}
          <nav className="hidden flex-1 items-center justify-start gap-5 pr-5 text-[16px] font-bold text-[#252720] lg:flex xl:gap-7 xl:text-[17px]">
            <Link href="/" className="shrink-0 transition hover:text-[#687f45]">
              خانه
            </Link>

            {categories.map((category) => (
              <div key={category.id} className="group relative shrink-0">
                <Link
                  href={`/categories/${category.slug}`}
                  className="flex items-center gap-1.5 py-4 transition hover:text-[#687f45]"
                >
                  {category.name}
                  {category.children && category.children.length > 0 && <ChevronIcon />}
                </Link>

                {category.children && category.children.length > 0 && (
                  <div className="invisible absolute right-0 top-full z-50 min-w-60 translate-y-2 rounded-xl border border-[#e7dfd2] bg-[#fffdf9] p-2 opacity-0 shadow-xl transition-all duration-200 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100">
                    <Link
                      href={`/categories/${category.slug}`}
                      className="block rounded-lg px-4 py-3 text-[17px] font-bold transition hover:bg-[#f3eee6] hover:text-[#687f45]"
                    >
                      مشاهده همه {category.name}
                    </Link>

                    {category.children.map((child) => (
                      <Link
                        key={child.id}
                        href={`/categories/${child.slug}`}
                        className="block rounded-lg px-4 py-3 text-[16px] font-medium text-[#68665e] transition hover:bg-[#f3eee6] hover:text-[#687f45]"
                      >
                        {child.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}

            <Link href="/#products" className="shrink-0 transition hover:text-[#687f45]">
              کالکشن جدید
            </Link>

            <Link href="/#discounts" className="shrink-0 transition hover:text-[#687f45]">
              تخفیف‌ها
            </Link>

            <Link href="#contact" className="shrink-0 transition hover:text-[#687f45]">
              ارتباط با ما
            </Link>
          </nav>

          {/* سمت چپ: جست‌وجو و آیکون‌ها */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <div className="hidden xl:block">
              <HeaderSearch />
            </div>

            {/* دکمه جست‌وجوی موبایل */}
            <button
              type="button"
              aria-label="جست‌وجوی محصولات"
              aria-expanded={mobileSearchOpen}
              onClick={() => {
                setMobileSearchOpen((open) => !open);
                closeMobileMenu();
              }}
              className={`${iconButtonClass} lg:hidden`}
            >
              <SearchIcon />
            </button>

            <div className="flex items-center gap-0.5 sm:gap-1">
              <Link href="/cart" aria-label="سبد خرید" className={iconButtonClass}>
                <BagIcon />
                {cartCount > 0 && (
                  <span className="absolute right-0 top-0 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#355b3d] px-1 text-[10px] font-black text-[#FAF8F5] shadow-sm">
                    {formattedCartCount}
                  </span>
                )}
                <span className={tooltipClass}>سبد خرید</span>
              </Link>

              <Link href="/favorites" aria-label="علاقه‌مندی‌ها" className={iconButtonClass}>
                <HeartIcon />
                <span className={tooltipClass}>علاقه‌مندی‌ها</span>
              </Link>

              {!isLoggedIn && (
                <Link href="/login" aria-label="حساب کاربری" className={iconButtonClass}>
                  <UserIcon />
                  <span className={tooltipClass}>حساب کاربری</span>
                </Link>
              )}
            </div>

            {/* دکمه خروج */}
            {isLoggedIn && (
              <button
                type="button"
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="group flex shrink-0 items-center gap-2 rounded-full border border-[#ded6ca] px-3 py-2.5 text-sm font-bold transition hover:border-[#687f45] hover:bg-[#eae3d7] hover:text-[#355b3d] disabled:cursor-not-allowed disabled:opacity-50 sm:px-4"
              >
                <UserIcon />
                <span>{isLoggingOut ? "در حال خروج..." : "خروج"}</span>
                {!isLoggingOut && <LogoutArrowIcon />}
              </button>
            )}
          </div>
        </div>

        {/* کادر جست‌وجوی موبایل */}
        {mobileSearchOpen && (
          <div className="border-t border-[#e7dfd2] bg-[#fffdf9] px-4 py-3 lg:hidden">
            <HeaderSearch mobile onSearch={closeMobileSearch} />
          </div>
        )}

        {/* منوی موبایل */}
        {mobileMenuOpen && (
          <nav className="border-t border-[#e7dfd2] bg-[#fffdf9] px-5 py-4 lg:hidden">
            <div className="flex flex-col">
              <Link href="/" onClick={closeMobileMenu} className="border-b border-[#eee7dc] py-3 text-base font-bold">
                خانه
              </Link>

              {categories.map((category) => (
                <div key={category.id} className="border-b border-[#eee7dc]">
                  <div className="flex items-center justify-between gap-3">
                    <Link
                      href={`/categories/${category.slug}`}
                      onClick={closeMobileMenu}
                      className="flex-1 py-3 text-base font-bold"
                    >
                      {category.name}
                    </Link>

                    {category.children && category.children.length > 0 && (
                      <button
                        type="button"
                        aria-label={`نمایش زیر دسته‌های ${category.name}`}
                        aria-expanded={openMobileCategory === category.id}
                        onClick={() =>
                          setOpenMobileCategory((current) =>
                            current === category.id ? null : category.id
                          )
                        }
                        className="p-2"
                      >
                        <ChevronIcon />
                      </button>
                    )}
                  </div>

                  {openMobileCategory === category.id &&
                    category.children &&
                    category.children.length > 0 && (
                      <div className="mb-3 mr-3 border-r-2 border-[#687f45] pr-4">
                        {category.children.map((child) => (
                          <Link
                            key={child.id}
                            href={`/categories/${child.slug}`}
                            onClick={closeMobileMenu}
                            className="block py-2.5 text-[16px] text-[#68665e] transition hover:text-[#355b3d]"
                          >
                            {child.name}
                          </Link>
                        ))}
                      </div>
                    )}
                </div>
              ))}

              <Link href="/#products" onClick={closeMobileMenu} className="border-b border-[#eee7dc] py-3 text-base font-bold">
                کالکشن جدید
              </Link>

              <Link href="/#discounts" onClick={closeMobileMenu} className="border-b border-[#eee7dc] py-3 text-base font-bold">
                تخفیف‌ها
              </Link>

              <Link href="/favorites" onClick={closeMobileMenu} className="flex items-center gap-3 border-b border-[#eee7dc] py-3 text-base font-bold">
                <HeartIcon />
                علاقه‌مندی‌ها
              </Link>

              <Link href="/cart" onClick={closeMobileMenu} className="flex items-center gap-3 border-b border-[#eee7dc] py-3 text-base font-bold">
                <BagIcon />
                سبد خرید
                {cartCount > 0 && (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#355b3d] px-1 text-[10px] font-bold text-[#FAF8F5]">
                    {formattedCartCount}
                  </span>
                )}
              </Link>

              <Link href="#contact" onClick={closeMobileMenu} className="border-b border-[#eee7dc] py-3 text-base font-bold">
                ارتباط با ما
              </Link>

              {isLoggedIn ? (
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                  className="group flex items-center gap-2 py-4 text-right text-base font-bold text-[#355b3d] disabled:opacity-50"
                >
                  <UserIcon />
                  {isLoggingOut ? "در حال خروج..." : "خروج از حساب کاربری"}
                  {!isLoggingOut && <LogoutArrowIcon />}
                </button>
              ) : (
                <Link
                  href="/login"
                  onClick={closeMobileMenu}
                  className="flex items-center gap-2 py-4 text-base font-bold"
                >
                  <UserIcon />
                  ورود به حساب کاربری
                </Link>
              )}
            </div>
          </nav>
        )}
      </header>
    </div>
  );
}
