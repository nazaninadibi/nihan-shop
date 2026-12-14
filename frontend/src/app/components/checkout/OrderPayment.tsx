
"use client";

import Link from "next/link";
import type {
  CreatedOrder,
  PaymentResult,
} from "@/types/checkout";

type OrderPaymentProps = {
  order: CreatedOrder;
  startingPayment: boolean;
  processingPayment: boolean;
  paymentStarted: boolean;
  paymentResult: PaymentResult | null;
  paymentFailed: boolean;
  onStartPayment: () => void;
  onMockPayment: (isSuccessful: boolean) => void;
  onRetryPayment: () => void;
};

function formatPrice(value: string | number) {
  return Number(value).toLocaleString("fa-IR");
}

export default function OrderPayment({
  order,
  startingPayment,
  processingPayment,
  paymentStarted,
  paymentResult,
  paymentFailed,
  onStartPayment,
  onMockPayment,
  onRetryPayment,
}: OrderPaymentProps) {
  const paymentSuccessful =
    paymentResult?.payment_status === "successful";

  return (
    <section className="rounded-3xl border border-[#e7e4d9] bg-white p-6 shadow-[0_8px_30px_rgba(47,58,37,0.04)] sm:p-8">
      <h2 className="text-xl font-black text-[#354832]">
        جزئیات سفارش
      </h2>

      <div className="mt-6 space-y-4 text-sm">
        <div className="flex justify-between gap-3 border-b border-[#efeee8] pb-4">
          <span className="text-[#858779]">شماره سفارش</span>
          <strong>{order.id}</strong>
        </div>

        <div className="flex justify-between gap-3 border-b border-[#efeee8] pb-4">
          <span className="text-[#858779]">مبلغ سفارش</span>
          <strong className="text-[#354832]">
            {formatPrice(order.total_price)} تومان
          </strong>
        </div>

        <div className="flex justify-between gap-3">
          <span className="text-[#858779]">وضعیت سفارش</span>
          <strong>
            {order.status === "paid"
              ? "پرداخت‌شده"
              : "در انتظار پرداخت"}
          </strong>
        </div>
      </div>

      {!paymentStarted && !paymentSuccessful && !paymentFailed && (
        <button
          type="button"
          onClick={onStartPayment}
          disabled={startingPayment}
          className="mt-8 w-full rounded-xl bg-[#526b42] px-6 py-4 font-black text-white transition hover:bg-[#405535] disabled:opacity-50"
        >
          {startingPayment
            ? "در حال اتصال به درگاه..."
            : "شروع پرداخت"}
        </button>
      )}

      {paymentStarted && !paymentResult && (
        <div className="mt-8 rounded-2xl border border-[#e7e4d9] bg-[#faf9f5] p-5">
          <h3 className="font-black text-[#354832]">
            درگاه پرداخت آزمایشی
          </h3>

          <p className="mt-3 text-sm leading-7 text-[#777b6e]">
            در محیط آزمایشی هستید. برای بررسی عملکرد سیستم،
            نتیجه پرداخت را انتخاب کنید.
          </p>

          <button
            type="button"
            onClick={() => onMockPayment(true)}
            disabled={processingPayment}
            className="mt-5 w-full rounded-xl bg-[#526b42] px-5 py-3 font-bold text-white disabled:opacity-50"
          >
            {processingPayment
              ? "در حال پردازش..."
              : "شبیه‌سازی پرداخت موفق"}
          </button>

          <button
            type="button"
            onClick={() => onMockPayment(false)}
            disabled={processingPayment}
            className="mt-3 w-full rounded-xl border border-red-200 px-5 py-3 font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
          >
            شبیه‌سازی پرداخت ناموفق
          </button>
        </div>
      )}

      {paymentSuccessful && (
        <div className="mt-8 rounded-2xl border border-green-200 bg-green-50 p-5">
          <h3 className="font-black text-green-700">
            پرداخت با موفقیت انجام شد
          </h3>

          <p className="mt-3 text-sm text-green-800">
            سفارش شما ثبت و پرداخت آن تأیید شد.
          </p>

          {paymentResult?.transaction_id && (
            <p className="mt-3 text-sm">
              شناسه تراکنش: {paymentResult.transaction_id}
            </p>
          )}

          <Link
            href="/"
            className="mt-5 inline-block rounded-xl bg-[#526b42] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#405535]"
          >
            بازگشت به فروشگاه
          </Link>
        </div>
      )}

      {paymentFailed && (
        <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-5">
          <h3 className="font-black text-red-700">
            پرداخت ناموفق بود
          </h3>

          <p className="mt-3 text-sm leading-7 text-red-700">
            سفارش در وضعیت انتظار پرداخت باقی مانده است.
            می‌توانید دوباره برای پرداخت تلاش کنید.
          </p>

          <button
            type="button"
            onClick={onRetryPayment}
            className="mt-5 w-full rounded-xl bg-[#526b42] px-5 py-3 font-bold text-white transition hover:bg-[#405535]"
          >
            تلاش مجدد برای پرداخت
          </button>
        </div>
      )}
    </section>
  );
}
