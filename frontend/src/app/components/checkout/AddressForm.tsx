
"use client";

import type { AddressFormData } from "@/types/checkout";

type AddressFormProps = {
  form: AddressFormData;
  saving: boolean;
  onChange: (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => void;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
};

export default function AddressForm({
  form,
  saving,
  onChange,
  onSubmit,
}: AddressFormProps) {
  const inputClass =
    "w-full rounded-xl border border-[#e5e5dc] bg-[#fbfbf8] px-4 py-3 text-sm outline-none transition placeholder:text-[#b0b1a6] focus:border-[#71845d] focus:bg-white focus:ring-4 focus:ring-[#71845d]/10";

  const labelClass =
    "mb-2 block text-xs font-bold text-[#626858]";

  return (
    <section className="rounded-3xl border border-[#e7e4d9] bg-white p-5 shadow-[0_8px_30px_rgba(47,58,37,0.04)] sm:p-7">
      <div className="mb-6">
        <h2 className="text-lg font-black text-[#354832]">
          ثبت آدرس جدید
        </h2>
        <p className="mt-1 text-xs leading-6 text-[#929286]">
          اطلاعات گیرنده و نشانی دقیق محل تحویل را وارد کنید.
        </p>
      </div>

      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label htmlFor="address-title" className={labelClass}>
            عنوان آدرس
          </label>
          <input
            id="address-title"
            name="title"
            value={form.title}
            onChange={onChange}
            placeholder="مثلاً خانه یا محل کار"
            required
            className={inputClass}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="address-province" className={labelClass}>
              استان
            </label>
            <input
              id="address-province"
              name="province"
              value={form.province}
              onChange={onChange}
              placeholder="استان"
              required
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="address-city" className={labelClass}>
              شهر
            </label>
            <input
              id="address-city"
              name="city"
              value={form.city}
              onChange={onChange}
              placeholder="شهر"
              required
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label htmlFor="address-postal-code" className={labelClass}>
            کد پستی
          </label>
          <input
            id="address-postal-code"
            name="postal_code"
            value={form.postal_code}
            onChange={onChange}
            placeholder="کد پستی ده رقمی"
            required
            maxLength={10}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="address-phone" className={labelClass}>
            شماره موبایل گیرنده
          </label>
          <input
            id="address-phone"
            name="phone"
            value={form.phone}
            onChange={onChange}
            placeholder="شماره موبایل"
            required
            maxLength={11}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="address-full" className={labelClass}>
            نشانی کامل
          </label>
          <textarea
            id="address-full"
            name="address"
            value={form.address}
            onChange={onChange}
            placeholder="خیابان، کوچه، پلاک، واحد و جزئیات نشانی"
            required
            rows={4}
            className={`${inputClass} resize-y leading-7`}
          />
        </div>

        <div className="rounded-2xl border border-[#dfe5d8] bg-[#f7f8f3] p-4">
          <p className="text-sm font-black text-[#354832]">
            موقعیت انتخاب‌شده روی نقشه
          </p>

          {form.latitude !== null && form.longitude !== null ? (
            <p
              dir="ltr"
              className="mt-2 break-all text-left text-xs text-[#526b42]"
            >
              {form.latitude.toFixed(6)},{" "}
              {form.longitude.toFixed(6)}
            </p>
          ) : (
            <p className="mt-2 text-xs text-[#858779]">
              هنوز نقطه‌ای روی نقشه انتخاب نشده است.
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full rounded-xl bg-[#526b42] px-6 py-3.5 text-sm font-black text-white shadow-[0_5px_15px_rgba(82,107,66,0.16)] transition hover:bg-[#405535] disabled:cursor-not-allowed disabled:opacity-50"
        >
          {saving ? "در حال ثبت آدرس..." : "ذخیره آدرس"}
        </button>
      </form>
    </section>
  );
}
