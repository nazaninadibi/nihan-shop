
"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import type { MouseEvent } from "react";

type ProductGalleryProps = {
  product: {
    name: string;
    image?: string | null;
    images?: {
      id: number;
      image: string;
    }[];
  };
};

const API_BASE =
  process.env.NEXT_PUBLIC_DJANGO_API_URL || "http://127.0.0.1:8000";

const FALLBACK_IMAGE = "/images/hero.png";

function getProductImage(image?: string | null) {
  if (!image) return FALLBACK_IMAGE;

  if (/^https?:\/\//i.test(image)) return image;

  return `${API_BASE}${image.startsWith("/") ? "" : "/"}${image}`;
}

export default function ProductGallery({ product }: ProductGalleryProps) {
  const images = useMemo(
    () =>
      Array.from(
        new Set([
          ...(product.image ? [product.image] : []),
          ...(product.images || []).map((item) => item.image),
        ])
      ),
    [product.image, product.images]
  );

  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [imageSrc, setImageSrc] = useState(FALLBACK_IMAGE);
  const [imageFailed, setImageFailed] = useState(false);
  const [isZoomOpen, setIsZoomOpen] = useState(false);
  const [isHoverZoom, setIsHoverZoom] = useState(false);
  const [zoomPosition, setZoomPosition] = useState({ x: 50, y: 50 });

  useEffect(() => {
    const timer = setTimeout(() => {
      setSelectedImageIndex(0);
      setImageSrc(getProductImage(images[0]));
      setImageFailed(false);
      setIsZoomOpen(false);
      setIsHoverZoom(false);
    }, 0);

    return () => clearTimeout(timer);
  }, [images]);

  function selectImage(index: number) {
    setSelectedImageIndex(index);
    setImageSrc(getProductImage(images[index]));
    setImageFailed(false);
    setIsHoverZoom(false);
  }

  function changeImage(direction: number) {
    if (images.length < 2) return;

    const next =
      (selectedImageIndex + direction + images.length) % images.length;

    selectImage(next);
  }

  function handleImageMove(event: MouseEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();

    setZoomPosition({
      x: Math.max(
        0,
        Math.min(100, ((event.clientX - rect.left) / rect.width) * 100)
      ),
      y: Math.max(
        0,
        Math.min(100, ((event.clientY - rect.top) / rect.height) * 100)
      ),
    });
  }

  return (
    <>
      <div className="w-full">
        <div className="flex flex-row items-start gap-3 sm:gap-4">
          {/* نوار تصاویر کوچک */}
          <div className="flex w-[68px] shrink-0 flex-col gap-3 sm:w-[82px]">
            {images.map((src, index) => (
              <button
                key={`${src}-${index}`}
                type="button"
                onClick={() => selectImage(index)}
                aria-label={`نمایش تصویر ${index + 1}`}
                aria-pressed={selectedImageIndex === index}
                className={`relative aspect-[3/4] w-full overflow-hidden rounded-xl border-2 bg-[#eae7de] transition-all duration-200 ${
                  selectedImageIndex === index
                    ? "border-[#687f45] shadow-md"
                    : "border-transparent opacity-75 hover:border-[#b8c2a8] hover:opacity-100"
                }`}
              >
                <Image
                  src={getProductImage(src)}
                  alt={`${product.name} - تصویر ${index + 1}`}
                  fill
                  unoptimized
                  sizes="82px"
                  className="object-cover"
                />

                {selectedImageIndex === index && (
                  <span className="absolute bottom-1.5 left-1.5 h-2 w-2 rounded-full bg-[#687f45] ring-2 ring-white" />
                )}
              </button>
            ))}
          </div>

          {/* تصویر اصلی */}
          <div className="min-w-0 flex-1">
            <div
              className="group relative overflow-hidden rounded-[24px] border border-[#e5e0d5] bg-[#ebe8df] shadow-[0_14px_38px_rgba(54,55,43,0.08)]"
              onMouseEnter={() => setIsHoverZoom(true)}
              onMouseLeave={() => setIsHoverZoom(false)}
              onMouseMove={handleImageMove}
            >
              <div className="relative aspect-[4/5] w-full overflow-hidden">
                <Image
                  src={imageSrc}
                  alt={product.name}
                  fill
                  unoptimized
                  sizes="(max-width: 768px) 100vw, 50vw"
                  onClick={() => setIsZoomOpen(true)}
                  onError={() => {
                    if (!imageFailed) {
                      setImageFailed(true);
                      setImageSrc(FALLBACK_IMAGE);
                    }
                  }}
                  draggable={false}
                  className={`select-none object-cover transition-transform duration-200 ease-out ${
                    isHoverZoom
                      ? "scale-[2.5] cursor-zoom-in"
                      : "scale-100 cursor-zoom-in"
                  }`}
                  style={{
                    transformOrigin: `${zoomPosition.x}% ${zoomPosition.y}%`,
                  }}
                />

                {imageFailed && (
                  <div className="absolute inset-x-3 bottom-3 rounded-xl bg-black/60 px-3 py-2 text-center text-xs text-white">
                    تصویر محصول در دسترس نیست.
                  </div>
                )}
              </div>

              <div className="pointer-events-none absolute bottom-4 left-4 flex items-center gap-2 rounded-full border border-white/70 bg-white/90 px-3 py-2 text-xs text-[#55594a] shadow-sm backdrop-blur transition group-hover:opacity-0">
                <span className="text-base">⌕</span>
                برای مشاهده جزئیات، موس را روی تصویر حرکت بده
              </div>

              <button
                type="button"
                onClick={() => setIsZoomOpen(true)}
                aria-label="نمایش بزرگ تصویر"
                className="absolute left-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/70 bg-white/90 text-[#596348] shadow-sm transition hover:scale-105"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-5 w-5"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                >
                  <circle cx="10.8" cy="10.8" r="6.8" />
                  <path d="m16 16 4.5 4.5M10.8 7.5v6.6M7.5 10.8h6.6" />
                </svg>
              </button>

              {images.length > 1 && (
                <span className="absolute right-4 top-4 rounded-full border border-white/70 bg-white/90 px-3 py-1.5 text-xs font-bold text-[#45483d] shadow-sm">
                  {selectedImageIndex + 1} / {images.length}
                </span>
              )}
            </div>

            <p className="mt-3 text-center text-xs text-[#969487]">
              برای دیدن جزئیات بافت و جنس لباس، روی تصویر برو
            </p>
          </div>
        </div>
      </div>

      {/* نمایش تمام‌صفحه تصویر */}
      {isZoomOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#171913]/95 p-3 backdrop-blur-sm sm:p-6"
          onClick={() => setIsZoomOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="نمایش بزرگ تصویر محصول"
        >
          <button
            type="button"
            onClick={() => setIsZoomOpen(false)}
            aria-label="بستن تصویر"
            className="absolute right-5 top-5 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-3xl text-white hover:bg-white/20"
          >
            ×
          </button>

          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  changeImage(-1);
                }}
                aria-label="تصویر قبلی"
                className="absolute left-4 top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-3xl text-white hover:bg-white/20"
              >
                ‹
              </button>

              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  changeImage(1);
                }}
                aria-label="تصویر بعدی"
                className="absolute right-4 top-1/2 z-10 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/10 text-3xl text-white hover:bg-white/20"
              >
                ›
              </button>
            </>
          )}

          <div
            className="flex max-h-[92vh] max-w-[90vw] flex-col items-center gap-4"
            onClick={(event) => event.stopPropagation()}
          >
            <Image
              src={imageSrc}
              alt={product.name}
              width={1200}
              height={1500}
              unoptimized
              className="max-h-[82vh] max-w-full rounded-2xl object-contain shadow-2xl"
            />

            {images.length > 1 && (
              <p className="text-sm text-white/70">
                تصویر {selectedImageIndex + 1} از {images.length}
              </p>
            )}
          </div>
        </div>
      )}
    </>
  );
}
