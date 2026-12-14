
"use client";

import type { Address } from "@/types/checkout";

type OrderConfirmationProps = {
  selectedAddress: number | null;
  selectedAddressData: Address | null;
  creatingOrder: boolean;
  loading: boolean;
  addressesCount: number;
  onCreateOrder: () => void;
};

export default function OrderConfirmation({
  selectedAddress,
  selectedAddressData,
  creatingOrder,
  loading,
  addressesCount,
  onCreateOrder,
}: OrderConfirmationProps) {
  return (
    <section className="rounded-3xl border border-[#e7e4d9] bg-white p-5 shadow-[0_8px_30px_rgba(47,58,37,0.04)] sm:col-span-2 sm:p-7">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-black text-[#354832]">
            تأیید آدرس و ثبت سفارش
          </h2>

          <p className="mt-2 text-xs leading-6 text-[#929286]">
            {selectedAddressData
              ? `آدرس انتخاب‌شده: ${selectedAddressData.title}، ${selectedAddressData.city}`
              : "برای ادامه، ابتدا یک آدرس انتخاب یا ثبت کنید."}
          </p>
        </div>

        <button
          type="button"
          onClick={onCreateOrder}
          disabled={
            !selectedAddress ||
            creatingOrder ||
            loading ||
            addressesCount === 0
          }
          className="shrink-0 rounded-xl bg-[#526b42] px-8 py-4 text-sm font-black text-white shadow-[0_5px_15px_rgba(82,107,66,0.18)] transition hover:-translate-y-0.5 hover:bg-[#405535] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {creatingOrder
            ? "در حال ثبت سفارش..."
            : "ثبت نهایی سفارش"}
        </button>
      </div>
    </section>
  );
}
