
"use client";

import { useEffect, useRef, useState } from "react";

export type SortOption =
  | "selected"
  | "bestselling"
  | "newest"
  | "cheapest"
  | "expensive";

type CategorySortProps = {
  selectedSort: SortOption;
  onSortChange: (value: SortOption) => void;
  onApply: () => void;
  discountOnly: boolean;
  onDiscountChange: (value: boolean) => void;
};

const sortOptions: { value: SortOption; label: string }[] = [
  { value: "selected", label: "منتخب‌ترین" },
  { value: "bestselling", label: "پرفروش‌ترین" },
  { value: "newest", label: "جدیدترین" },
  { value: "cheapest", label: "ارزان‌ترین" },
  { value: "expensive", label: "گران‌ترین" },
];

export default function CategorySort({
  selectedSort,
  onSortChange,
  onApply,
  discountOnly,
  onDiscountChange,
}: CategorySortProps) {
  const [isOpen, setIsOpen] = useState(false);
  const sortPanelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    function handleOutsideClick(event: MouseEvent) {
      if (
        sortPanelRef.current &&
        !sortPanelRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setIsOpen(false);
    }

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen]);

  function handleApply() {
    onApply();
    setIsOpen(false);
  }

  return (
    <div className="relative order-first shrink-0" ref={sortPanelRef}>
      <button
        type="button"
        onClick={() => setIsOpen((previous) => !previous)}
        aria-expanded={isOpen}
        className={`group inline-flex items-center gap-1 whitespace-nowrap rounded-lg border px-2 py-1.5 text-[10px] font-bold transition-all duration-200 sm:gap-2 sm:px-3 sm:py-2 sm:text-xs ${
          isOpen
            ? "border-white/70 bg-[#71845d]/25 text-[#354832] shadow-sm backdrop-blur-md ring-1 ring-white/50"
            : "border-[#dedacb] bg-[#fbf9f4] text-[#354832] shadow-sm hover:border-[#87916b] hover:bg-[#edf0e7]"
        }`}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="13"
          height="13"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="sm:h-[15px] sm:w-[15px]"
        >
          <path d="M4 7h16" />
          <path d="M7 12h10" />
          <path d="M10 17h4" />
        </svg>

        مرتب‌سازی و فیلتر

        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="10"
          height="10"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`transition-transform duration-200 sm:h-3 sm:w-3 ${
            isOpen ? "rotate-180" : ""
          }`}
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full z-40 mt-2 w-[220px] overflow-hidden rounded-xl border border-[#e5e0d4] bg-[#fffdf8]/95 p-2.5 shadow-[0_12px_35px_rgba(38,43,31,0.14)] backdrop-blur-xl">
          <div className="mb-2 border-b border-[#eee9df] px-2 pb-2">
            <h2 className="text-xs font-black text-[#354832]">
              مرتب‌سازی محصولات
            </h2>
            <p className="mt-1 text-[10px] text-[#92917f]">
              نحوه نمایش محصولات را انتخاب کن
            </p>
          </div>

          <div className="space-y-1">
            {sortOptions.map((option) => {
              const isSelected = selectedSort === option.value;

              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => onSortChange(option.value)}
                  className={`flex w-full items-center justify-between rounded-md border px-2.5 py-2 text-right text-xs transition-all duration-200 ${
                    isSelected
                      ? "border-white/70 bg-[#71845d]/25 font-bold text-[#354832] shadow-sm backdrop-blur-md ring-1 ring-white/50"
                      : "border-transparent text-[#626354] hover:bg-[#f5f2eb] hover:text-[#354832]"
                  }`}
                >
                  <span>{option.label}</span>

                  <span
                    className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                      isSelected
                        ? "border-[#526744]"
                        : "border-[#d7d2c5]"
                    }`}
                  >
                    {isSelected && (
                      <span className="h-2 w-2 rounded-full bg-[#526744]" />
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="my-3 border-t border-[#eee9df]" />

          <label className="flex cursor-pointer items-center justify-between rounded-md px-2.5 py-3 text-xs font-bold text-[#354832] transition hover:bg-[#f5f2eb]">
            <span>فقط محصولات تخفیف‌دار</span>

            <input
              type="checkbox"
              checked={discountOnly}
              onChange={(event) =>
                onDiscountChange(event.target.checked)
              }
              className="h-4 w-4 cursor-pointer accent-[#526744]"
            />
          </label>

          <div className="mt-2 border-t border-[#eee9df] pt-2">
            <button
              type="button"
              onClick={handleApply}
              className="w-full rounded-lg border border-white/60 bg-[#354832]/90 px-3 py-2 text-xs font-bold text-white shadow-sm backdrop-blur-md transition hover:bg-[#263b2b] active:scale-[0.98]"
            >
              اعمال فیلتر
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
