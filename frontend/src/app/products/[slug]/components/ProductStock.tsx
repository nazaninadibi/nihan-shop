type ProductStockProps = {
  hasVariants: boolean;
  selectedVariantExists: boolean;
  selectedColor: string;
  selectedSize: string;
  availableStock: number;
  formatPrice: (value: number | string | null | undefined) => string;
};

export default function ProductStock({
  hasVariants,
  selectedVariantExists,
  selectedColor,
  selectedSize,
  availableStock,
  formatPrice,
}: ProductStockProps) {
  const isAvailable = selectedVariantExists && availableStock > 0;

  return (
    <section className="mt-5 rounded-2xl border border-[#e5e8dc] bg-[#f8f9f4] p-4 sm:p-5">
      {hasVariants ? (
        selectedVariantExists ? (
          <>
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#e9eee1] text-[#687f45]">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="h-4 w-4"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M4 7.5 12 3l8 4.5v9L12 21l-8-4.5v-9Z" />
                    <path d="m4.5 7.8 7.5 4.3 7.5-4.3M12 12.1V21" />
                  </svg>
                </span>
                <span className="text-sm font-bold text-[#45483d]">
                  تنوع انتخاب‌شده
                </span>
              </div>

              <span className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-[#68685f]">
                {[selectedColor, selectedSize].filter(Boolean).join(" / ")}
              </span>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-[#e7e9df] pt-3">
              <span className="text-sm text-[#77796e]">
                موجودی این تنوع
              </span>

              <div className="flex items-center gap-2">
                <span
                  className={`h-2 w-2 rounded-full ${
                    isAvailable ? "bg-[#789451]" : "bg-red-500"
                  }`}
                />
                <span
                  className={`text-sm font-extrabold ${
                    isAvailable ? "text-[#617a40]" : "text-red-600"
                  }`}
                >
                  {isAvailable
                    ? `${formatPrice(availableStock)} عدد`
                    : "ناموجود"}
                </span>
              </div>
            </div>
          </>
        ) : (
          <div className="flex items-start gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-500">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-4 w-4"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="9" />
                <path d="m9 9 6 6m0-6-6 6" />
              </svg>
            </span>
            <p className="text-sm leading-7 text-[#8b514b]">
              این ترکیب رنگ و سایز در فهرست تنوع‌های محصول موجود نیست.
              برای خرید، ترکیب دیگری انتخاب کن.
            </p>
          </div>
        )
      ) : (
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#e9eee1] text-[#687f45]">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                className="h-4 w-4"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M4 7.5 12 3l8 4.5v9L12 21l-8-4.5v-9Z" />
                <path d="m4.5 7.8 7.5 4.3 7.5-4.3M12 12.1V21" />
              </svg>
            </span>
            <span className="text-sm font-bold text-[#45483d]">
              موجودی انبار
            </span>
          </div>

          <span
            className={`text-sm font-extrabold ${
              availableStock > 0 ? "text-[#617a40]" : "text-red-600"
            }`}
          >
            {availableStock > 0
              ? `${formatPrice(availableStock)} عدد`
              : "ناموجود"}
          </span>
        </div>
      )}
    </section>
  );
}