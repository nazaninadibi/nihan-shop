"use client";

type ProductVariantsProps = {
  colors: string[];
  sizes: string[];
  selectedColor: string;
  selectedSize: string;
  hasVariants: boolean;
  hasColorOptions: boolean;
  hasSizeOptions: boolean;
  isColorAvailable: (color: string) => boolean;
  isSizeAvailable: (size: string) => boolean;
  onColorChange: (color: string) => void;
  onSizeChange: (size: string) => void;
};

function getColorCode(color?: string | null) {
  const normalized = (color || "").trim().toLowerCase();

  const colorMap: Record<string, string> = {
    مشکی: "#252525",
    سیاه: "#252525",
    black: "#252525",
    سفید: "#ffffff",
    white: "#ffffff",
    قرمز: "#c93636",
    red: "#c93636",
    آبی: "#4d6fba",
    blue: "#4d6fba",
    "سرمه‌ای": "#263653",
    سرمه_ای: "#263653",
    navy: "#263653",
    سبز: "#647658",
    green: "#647658",
    زیتونی: "#73795d",
    olive: "#73795d",
    "قهوه‌ای": "#86664f",
    brown: "#86664f",
    کرم: "#ded1b8",
    cream: "#ded1b8",
    طوسی: "#929292",
    خاکستری: "#929292",
    gray: "#929292",
    grey: "#929292",
    صورتی: "#dca7b6",
    pink: "#dca7b6",
    بژ: "#c8b49a",
    beige: "#c8b49a",
  };

  return colorMap[normalized] || "#b9ad9b";
}

export default function ProductVariants({
  colors,
  sizes,
  selectedColor,
  selectedSize,
  hasVariants,
  hasColorOptions,
  hasSizeOptions,
  isColorAvailable,
  isSizeAvailable,
  onColorChange,
  onSizeChange,
}: ProductVariantsProps) {
  if (!hasVariants) return null;

  return (
    <div className="mt-8 space-y-8">
      {/* انتخاب رنگ */}
      {hasColorOptions && (
        <section>
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-extrabold text-[#34382d]">
                رنگ محصول
              </h2>
              <p className="mt-1 text-[11px] text-[#929184]">
                رنگ موردنظرت را انتخاب کن
              </p>
            </div>

            {selectedColor && (
              <span className="rounded-full border border-[#dfe4d5] bg-[#f0f2e9] px-3 py-1.5 text-xs font-bold text-[#687f45]">
                {selectedColor}
              </span>
            )}
          </div>

          <div className="flex flex-wrap gap-3">
            {colors.map((color) => {
              const selected = selectedColor === color;
              const available = isColorAvailable(color);

              return (
                <button
                  key={color}
                  type="button"
                  disabled={!available}
                  aria-pressed={selected}
                  aria-label={`انتخاب رنگ ${color}`}
                  onClick={() => onColorChange(color)}
                  className={`group relative flex min-w-[108px] items-center gap-2.5 rounded-2xl border px-3 py-3 text-right transition-all duration-200 ${
                    selected
                      ? "border-[#687f45] bg-[#eef1e8] shadow-[0_3px_12px_rgba(104,127,69,0.12)]"
                      : available
                        ? "border-[#e8e5db] bg-white/80 hover:border-[#aab795] hover:bg-[#fafbf7]"
                        : "cursor-not-allowed border-[#ebe8e0] bg-[#f2f0eb] opacity-50"
                  }`}
                >
                  <span
                    className={`relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full border ${
                      color.trim().toLowerCase() === "سفید" ||
                      color.trim().toLowerCase() === "white"
                        ? "border-[#d7d4ca]"
                        : "border-black/10"
                    }`}
                    style={{ backgroundColor: getColorCode(color) }}
                  >
                    {selected && (
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        className={`h-4 w-4 ${
                          ["سفید", "white", "کرم", "cream"].includes(
                            color.trim().toLowerCase()
                          )
                            ? "text-[#34382d]"
                            : "text-white"
                        }`}
                        stroke="currentColor"
                        strokeWidth="2.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="m5 12 4 4L19 6" />
                      </svg>
                    )}
                    {!available && (
                      <span className="absolute h-[2px] w-10 rotate-[-45deg] bg-[#a65e57]" />
                    )}
                  </span>

                  <span className="flex min-w-0 flex-col">
                    <span className="text-xs font-bold text-[#414438]">
                      {color}
                    </span>
                    {!available && (
                      <span className="mt-1 text-[10px] text-[#a65e57]">
                        ناموجود
                      </span>
                    )}
                  </span>

                  {selected && (
                    <span className="absolute -left-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#687f45] text-white shadow-sm">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        className="h-3 w-3"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="m5 12 4 4L19 6" />
                      </svg>
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* انتخاب سایز */}
      {hasSizeOptions && (
        <section>
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-extrabold text-[#34382d]">
                انتخاب سایز
              </h2>
              <p className="mt-1 text-[11px] text-[#929184]">
                سایز مناسب خودت را انتخاب کن
              </p>
            </div>

            {selectedSize && (
              <span className="rounded-full border border-[#dfe4d5] bg-[#f0f2e9] px-3 py-1.5 text-xs font-bold text-[#687f45]">
                سایز {selectedSize}
              </span>
            )}
          </div>

          <div className="flex flex-wrap gap-2.5">
            {sizes.map((size) => {
              const selected = selectedSize === size;
              const available = isSizeAvailable(size);

              return (
                <button
                  key={size}
                  type="button"
                  disabled={!available}
                  aria-pressed={selected}
                  aria-label={`انتخاب سایز ${size}`}
                  onClick={() => onSizeChange(size)}
                  className={`relative flex h-12 min-w-[58px] items-center justify-center rounded-xl border px-4 text-sm font-extrabold transition-all duration-200 ${
                    selected
                      ? "border-[#687f45] bg-[#687f45] text-white shadow-[0_4px_12px_rgba(104,127,69,0.22)]"
                      : available
                        ? "border-[#e5e2d8] bg-white text-[#45483d] hover:border-[#8c9c72] hover:bg-[#f4f6ef]"
                        : "cursor-not-allowed border-[#ebe8e0] bg-[#f2f0eb] text-[#aaa79c] opacity-60"
                  }`}
                >
                  <span className={!available ? "line-through" : ""}>
                    {size}
                  </span>

                  {!available && (
                    <span className="absolute inset-0 flex items-center justify-center">
                      <span className="h-[1.5px] w-9 rotate-[-25deg] bg-[#a65e57]" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <p className="mt-3 flex items-center gap-2 text-[11px] leading-6 text-[#929184]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#a65e57]" />
            سایزهای ناموجود برای رنگ انتخاب‌شده قابل انتخاب نیستند.
          </p>
        </section>
      )}
    </div>
  );
}