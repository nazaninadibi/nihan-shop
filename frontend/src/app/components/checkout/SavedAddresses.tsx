
"use client";

import type { Address } from "@/types/checkout";

type SavedAddressesProps = {
  addresses: Address[];
  selectedAddress: number | null;
  loading: boolean;
  deletingAddress: number | null;
  onSelectAddress: (addressId: number) => void;
  onDeleteAddress: (addressId: number) => void;
};

export default function SavedAddresses({
  addresses,
  selectedAddress,
  loading,
  deletingAddress,
  onSelectAddress,
  onDeleteAddress,
}: SavedAddressesProps) {
  return (
    <section className="rounded-3xl border border-[#e7e4d9] bg-white p-5 shadow-[0_8px_30px_rgba(47,58,37,0.04)] sm:p-7">
      <div className="mb-6 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-black text-[#354832]">
            آدرس‌های ذخیره‌شده
          </h2>
          <p className="mt-1 text-xs text-[#929286]">
            آدرس موردنظر برای تحویل سفارش را انتخاب کنید.
          </p>
        </div>

        <span className="rounded-xl bg-[#71845d]/10 px-3 py-2 text-xs font-bold text-[#526b42]">
          {addresses.length.toLocaleString("fa-IR")} آدرس
        </span>
      </div>

      {loading ? (
        <div className="rounded-2xl bg-[#f7f6f1] p-6 text-center text-sm text-[#858779]">
          در حال دریافت آدرس‌ها...
        </div>
      ) : addresses.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#d8d9cb] bg-[#faf9f5] px-5 py-9 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#71845d]/10 text-[#65784d]">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              className="h-6 w-6"
              aria-hidden="true"
            >
              <path
                d="M12 5v14M5 12h14"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </div>

          <p className="font-bold text-[#526047]">
            هنوز آدرسی ثبت نکرده‌اید
          </p>

          <p className="mt-2 text-xs leading-6 text-[#929286]">
            از فرم کنار صفحه اولین آدرس خود را ثبت کنید.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {addresses.map((address) => {
            const isSelected = selectedAddress === address.id;

            return (
              <div
                key={address.id}
                onClick={() => onSelectAddress(address.id)}
                className={`cursor-pointer rounded-2xl border p-4 transition-all duration-200 ${
                  isSelected
                    ? "border-[#71845d] bg-[#71845d]/[0.07] shadow-[0_4px_16px_rgba(82,107,66,0.08)]"
                    : "border-[#e9e8e0] bg-white hover:border-[#c5cdb8] hover:bg-[#fbfbf8]"
                }`}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="radio"
                    name="selectedAddress"
                    checked={isSelected}
                    onChange={() => onSelectAddress(address.id)}
                    onClick={(event) => event.stopPropagation()}
                    className="mt-1 h-4 w-4 accent-[#526b42]"
                  />

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-black text-[#354832]">
                        {address.title}
                      </h3>

                      {isSelected && (
                        <span className="rounded-md bg-[#71845d]/15 px-2 py-1 text-[10px] font-bold text-[#526b42]">
                          انتخاب‌شده
                        </span>
                      )}
                    </div>

                    <p className="mt-2 text-sm leading-7 text-[#686d60]">
                      {address.province}، {address.city}
                    </p>

                    <p className="text-sm leading-7 text-[#686d60]">
                      {address.address}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-[#858779]">
                      <span>
                        کد پستی: {address.postal_code}
                      </span>
                      <span>
                        موبایل: {address.phone}
                      </span>
                    </div>

                    {address.latitude != null &&
                      address.longitude != null && (
                        <p className="mt-2 text-xs font-semibold text-[#526b42]">
                          موقعیت مکانی ثبت شده است.
                        </p>
                      )}

                    <button
                      type="button"
                      disabled={deletingAddress === address.id}
                      onClick={(event) => {
                        event.stopPropagation();
                        onDeleteAddress(address.id);
                      }}
                      className="mt-4 rounded-lg border border-red-200 px-3 py-2 text-xs font-bold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {deletingAddress === address.id
                        ? "در حال حذف..."
                        : "حذف این آدرس"}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
