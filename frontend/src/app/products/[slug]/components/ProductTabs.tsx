
"use client";

import { useState } from "react";
import ProductReviews from "./ProductReviews";

type ProductTabsProps = {
  productId: number;
  description?: string;
};

export default function ProductTabs({
  productId,
  description,
}: ProductTabsProps) {
  const [activeTab, setActiveTab] = useState<"specs" | "reviews">("specs");

  return (
    <section className="mt-0 w-full">
      {/* سربرگ توضیحات و خط ظریف */}
      <div className="mb-4 border-t border-[#e5ded2] pt-4">
        <h2 className="text-base font-extrabold text-[#292b25] sm:text-lg">
          توضیحات محصول
        </h2>
        <p className="mt-1 text-xs text-[#929184] sm:text-sm">
          جزئیات بیشتر درباره محصول را اینجا بخوانید.
        </p>
      </div>

      {/* دکمه‌های تب */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => setActiveTab("specs")}
          className={`flex min-h-[64px] items-center justify-center gap-2 rounded-2xl border px-3 py-4 text-sm font-bold transition-all duration-200 sm:min-h-[72px] sm:text-base ${
            activeTab === "specs"
              ? "border-[#687f45] bg-[#687f45] text-white shadow-md shadow-[#687f45]/15"
              : "border-[#e5ded2] bg-[#fbf9f5] text-[#686b5c] hover:border-[#687f45]/50 hover:bg-[#edf0e7]"
          }`}
        >
          <svg
            className="h-5 w-5 shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <path d="M14 2v6h6" />
            <path d="M8 13h8" />
            <path d="M8 17h8" />
          </svg>
          مشخصات فنی
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("reviews")}
          className={`flex min-h-[64px] items-center justify-center gap-2 rounded-2xl border px-3 py-4 text-sm font-bold transition-all duration-200 sm:min-h-[72px] sm:text-base ${
            activeTab === "reviews"
              ? "border-[#687f45] bg-[#687f45] text-white shadow-md shadow-[#687f45]/15"
              : "border-[#e5ded2] bg-[#fbf9f5] text-[#686b5c] hover:border-[#687f45]/50 hover:bg-[#edf0e7]"
          }`}
        >
          <svg
            className="h-5 w-5 shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9-5.4-2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z" />
          </svg>
          نظرات مشتریان
        </button>
      </div>

      {/* محتوای تب انتخاب‌شده */}
      <div className="mt-4 overflow-hidden rounded-2xl border border-[#e8e1d6] bg-[#fbf9f5] p-4 sm:mt-5 sm:p-6">
        {activeTab === "specs" ? (
          <div>
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#edf0e7] text-[#687f45]">
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <path d="M14 2v6h6" />
                  <path d="M8 13h8" />
                  <path d="M8 17h8" />
                </svg>
              </div>

              <div>
                <h3 className="text-sm font-extrabold text-[#292b25] sm:text-base">
                  مشخصات و توضیحات محصول
                </h3>
                <p className="mt-1 text-xs text-[#929184]">
                  اطلاعات تکمیلی درباره این محصول
                </p>
              </div>
            </div>

            <div className="rounded-xl bg-[#f5f2ec] p-4 text-sm leading-8 text-[#66685d] sm:p-5 sm:text-base">
              {description || "توضیحاتی برای این محصول ثبت نشده است."}
            </div>
          </div>
        ) : (
          <ProductReviews productId={productId} />
        )}
      </div>
    </section>
  );
}
