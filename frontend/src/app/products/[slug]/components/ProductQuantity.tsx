
"use client";

type ProductQuantityProps = {
  price: number | string;
  quantity: number;
  setQuantity: (value: number | ((current: number) => number)) => void;
  availableStock: number;
  canBuy: boolean;
  isActive?: boolean;
  onAddToCart: () => void;
  isAddingToCart: boolean;
};

function formatPrice(value: number | string) {
  const amount = Number(value ?? 0);

  if (!Number.isFinite(amount)) return "۰";

  return new Intl.NumberFormat("fa-IR", {
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function ProductQuantity({
  price,
  quantity,
  setQuantity,
  availableStock,
  canBuy,
  isActive,
  onAddToCart,
  isAddingToCart,
}: ProductQuantityProps) {
  const totalPrice = Number(price) * quantity;

  return (
    <section className="mt-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-sm font-extrabold text-[#414438]">
          تعداد سفارش
        </span>

        <span className="text-xs text-[#858579]">
          {canBuy
            ? `${formatPrice(availableStock)} عدد قابل سفارش`
            : "امکان سفارش در حال حاضر وجود ندارد"}
        </span>
      </div>

      <div className="mt-3 flex items-center justify-between gap-4 rounded-2xl border border-[#e7e8df] bg-white p-3">
        <div className="flex items-center rounded-xl bg-[#f3f5ed] p-1">
          <button
            type="button"
            aria-label="افزایش تعداد"
            onClick={() =>
              setQuantity((current) =>
                Math.min(current + 1, availableStock)
              )
            }
            disabled={!canBuy || quantity >= availableStock}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-xl font-bold text-[#687f45] transition hover:bg-[#e6ebdc] disabled:cursor-not-allowed disabled:opacity-30"
          >
            +
          </button>

          <span className="min-w-14 px-2 text-center text-xl font-black tabular-nums text-[#34382d]">
            {formatPrice(quantity)}
          </span>

          <button
            type="button"
            aria-label="کاهش تعداد"
            onClick={() =>
              setQuantity((current) => Math.max(1, current - 1))
            }
            disabled={!canBuy || quantity <= 1}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-xl font-bold text-[#687f45] transition hover:bg-[#e6ebdc] disabled:cursor-not-allowed disabled:opacity-30"
          >
            −
          </button>
        </div>

        <span className="text-xs text-[#858579]">
          انتخاب تعداد محصول
        </span>
      </div>

      <div className="mt-4 rounded-2xl border border-[#e2e7d8] bg-[#f0f3e9] p-4 sm:p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <span className="text-sm font-bold text-[#55594b]">
              مبلغ کل
            </span>
            <p className="mt-1 text-[11px] text-[#858879]">
              بر اساس تعداد انتخاب‌شده
            </p>
          </div>

          <div className="flex items-baseline gap-2">
            <span className="text-xl font-black text-[#52683a] sm:text-2xl">
              {formatPrice(totalPrice)}
            </span>
            <span className="text-xs font-medium text-[#77796e]">
              تومان
            </span>
          </div>
        </div>
      </div>

      <button
        type="button"
        disabled={!canBuy || isAddingToCart}
        onClick={onAddToCart}
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#174D35] px-6 py-4 text-sm font-extrabold text-white shadow-[0_6px_18px_rgba(23,77,53,0.28)] transition hover:bg-[#103D2A] hover:shadow-[0_8px_24px_rgba(23,77,53,0.38)] active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-[#a7aa9e] disabled:shadow-none"
      >
        {isAddingToCart ? (
          <>
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
            در حال افزودن...
          </>
        ) : isActive === false ? (
          "محصول غیرفعال است"
        ) : canBuy ? (
          <>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-5 w-5"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 3h2l2.2 11.2a2 2 0 0 0 2 1.6h8.9a2 2 0 0 0 1.9-1.4L22 8H6" />
              <circle cx="10" cy="20" r="1" />
              <circle cx="18" cy="20" r="1" />
            </svg>
            افزودن به سبد خرید
          </>
        ) : (
          "این تنوع ناموجود است"
        )}
      </button>
    </section>
  );
}
