
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";

const slides = [
  {
    label: "NIHAN / NEW COLLECTION",
    title: "کالکشن جدید نیهان",
    description: "جدیدترین انتخاب‌ها برای استایلی خاص و متفاوت",
    href: "/#products",
    background: "from-[#30322b] via-[#45483b] to-[#68704f]",
    image: "/images/banners/newc.jpg",
  },
  {
    label: "NIHAN / SPECIAL SALE",
    title: "تخفیف‌های ویژه",
    description: "انتخاب‌های دوست‌داشتنی با قیمت‌های جذاب",
    href: "/#discounts",
    background: "from-[#493b32] via-[#765b46] to-[#a17b5d]",
    image: "/images/banners/discount.jpg",
  },
  {
    label: "NIHAN / ALL COLLECTION",
    title: "همه محصولات نیهان",
    description: "مجموعه کامل محصولات زنانه و سایر دسته‌بندی‌ها",
    href: "/products",
    background: "from-[#303b35] via-[#465b4a] to-[#71836a]",
    image: "/images/banners/product.jpg",
  },
];

export default function HomeBanner() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const touchStartX = useRef(0);

  const goToNextSlide = () => {
    setCurrentSlide((current) => (current + 1) % slides.length);
  };

  const goToPreviousSlide = () => {
    setCurrentSlide(
      (current) => (current - 1 + slides.length) % slides.length
    );
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    touchStartX.current = event.clientX;
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    const distance = touchStartX.current - event.clientX;

    if (Math.abs(distance) < 50) return;

    if (distance > 0) {
      goToNextSlide();
    } else {
      goToPreviousSlide();
    }
  };

  useEffect(() => {
    const timer = window.setInterval(goToNextSlide, 5000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section id="home" className="w-full">
      <div
        className="relative h-[260px] w-full overflow-hidden bg-[#252720] sm:h-[420px] lg:h-[520px]"
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
      >
        {slides.map((slide, index) => (
          <Link
            key={slide.label}
            href={slide.href}
            className={`absolute inset-0 block transition-all duration-700 ease-in-out ${
              currentSlide === index
                ? "z-10 translate-x-0 opacity-100"
                : "pointer-events-none z-0 translate-x-4 opacity-0"
            }`}
          >
            {slide.image ? (
              <Image
                src={slide.image}
                alt={slide.title}
                fill
                priority={index === 0}
                sizes="100vw"
                className="absolute inset-0 object-cover"
              />
            ) : (
              <div
                className={`absolute inset-0 bg-gradient-to-l ${slide.background}`}
              />
            )}

            <div className="absolute inset-0 bg-gradient-to-l from-black/75 via-black/30 to-transparent" />

            <div className="relative z-10 flex h-full items-center justify-start px-5 text-right text-white sm:px-12 lg:px-20">
              <div className="max-w-[550px]">
                <span className="mb-2 inline-block text-[10px] font-bold tracking-wider text-[#e9dfaa] sm:mb-4 sm:text-sm sm:tracking-widest">
                  {slide.label}
                </span>

                <h2 className="text-xl font-black leading-snug sm:text-5xl sm:leading-relaxed lg:text-6xl">
                  {slide.title}
                </h2>

                <p className="mt-2 max-w-md text-xs leading-6 text-white/85 sm:mt-3 sm:text-base sm:leading-7">
                  {slide.description}
                </p>

                <span className="mt-4 inline-flex rounded-full bg-[#e9dfaa] px-4 py-2 text-xs font-bold text-[#252720] sm:mt-6 sm:px-6 sm:py-3 sm:text-sm">
                  مشاهده و خرید
                  <span className="mr-2">←</span>
                </span>
              </div>
            </div>
          </Link>
        ))}

        <button
          type="button"
          onClick={goToPreviousSlide}
          aria-label="اسلاید قبلی"
          className="absolute right-4 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-2xl text-white hover:bg-black/65"
        >
          ‹
        </button>

        <button
          type="button"
          onClick={goToNextSlide}
          aria-label="اسلاید بعدی"
          className="absolute left-4 top-1/2 z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-2xl text-white hover:bg-black/65"
        >
          ›
        </button>

        <div className="absolute bottom-5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2">
          {slides.map((slide, index) => (
            <button
              key={slide.label}
              type="button"
              onClick={() => setCurrentSlide(index)}
              aria-label={`رفتن به اسلاید ${index + 1}`}
              className={`h-2 rounded-full transition-all duration-300 ${
                currentSlide === index
                  ? "w-8 bg-[#e9dfaa]"
                  : "w-2 bg-white/60"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
