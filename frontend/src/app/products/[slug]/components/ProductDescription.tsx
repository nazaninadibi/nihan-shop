
type ProductDescriptionProps = {
  description?: string | null;
};

export default function ProductDescription({
  description,
}: ProductDescriptionProps) {
  return (
    <section className="rounded-2xl border border-[#e7e5d9] bg-white/65 p-4 sm:p-5">
      <div className="mb-3 flex items-center gap-2.5">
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
            <path d="M7 3.5h7l4 4V20a1 1 0 0 1-1 1H7a2 2 0 0 1-2-2V5.5a2 2 0 0 1 2-2Z" />
            <path d="M14 3.5V8h4" />
            <path d="M8.5 12h7" />
            <path d="M8.5 15.5h7" />
          </svg>
        </span>

        <div>
          <h2 className="text-sm font-extrabold text-[#34382d]">
            درباره این محصول
          </h2>
          <p className="mt-0.5 text-[10px] text-[#929184]">
            جزئیات و ویژگی‌های محصول
          </p>
        </div>
      </div>

      <p className="whitespace-pre-line text-[13px] leading-8 text-[#66685d] sm:text-sm">
        {description?.trim() ||
          "برای این محصول هنوز توضیحاتی ثبت نشده است."}
      </p>
    </section>
  );
}
