
import Link from "next/link";

export default function CheckoutHeader() {
  return (
    <>
      <Link
        href="/cart"
        className="mb-7 inline-flex items-center gap-2 text-sm font-bold text-[#65784d] transition hover:text-[#405535]"
      >
        <span>←</span>
        بازگشت به سبد خرید
      </Link>

      <header className="mb-8 rounded-3xl border border-[#e7e4d9] bg-white p-6 shadow-[0_8px_30px_rgba(47,58,37,0.04)] sm:p-8">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <span className="mb-3 inline-flex rounded-full bg-[#71845d]/10 px-3 py-1 text-xs font-bold text-[#65784d]">
              فروشگاه نیهان
            </span>

            <h1 className="text-2xl font-black text-[#354832] sm:text-3xl">
              تکمیل اطلاعات ارسال
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-7 text-[#858779]">
              آدرس تحویل سفارش را انتخاب کنید یا یک آدرس جدید
              برای ارسال سفارش خود ثبت کنید.
            </p>
          </div>

          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#71845d]/10 text-[#526b42]">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-8 w-8"
              aria-hidden="true"
            >
              <path
                d="M20 10.2C20 15.1 12 21 12 21S4 15.1 4 10.2a8 8 0 1 1 16 0Z"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle
                cx="12"
                cy="10"
                r="2.5"
                stroke="currentColor"
                strokeWidth="1.7"
              />
            </svg>
          </div>
        </div>
      </header>
    </>
  );
}
