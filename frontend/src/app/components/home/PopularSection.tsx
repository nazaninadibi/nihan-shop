
import Image from "next/image";

export default function PopularSection() {
  return (
    <section
      id="popular"
      className="mx-auto max-w-[1600px] px-3 pb-14 pt-6 sm:px-6 sm:pb-20"
    >
      <div className="mb-7 text-center">
        <p className="mb-2 text-[10px] tracking-[0.3em] text-[#85856a]">
          NIHAN SELECTION
        </p>

        <h2 className="text-2xl font-black text-[#292b25] sm:text-3xl">
          انتخاب محبوب نیهان
        </h2>

        <p className="mt-3 text-sm text-[#85856a]">
          انتخابی خاص برای استایلی ماندگار
        </p>
      </div>

      <div className="relative mx-auto flex min-h-[330px] max-w-5xl items-end overflow-hidden rounded-3xl bg-[#77766e] sm:min-h-[430px]">
        <Image
          src="/images/home/popular.jpg"
          alt="استایل منتخب نیهان"
          fill
          sizes="(max-width: 640px) 100vw, 1024px"
          unoptimized
          className="absolute inset-0 object-cover"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

        <div className="relative w-full p-7 text-white sm:p-12">
          <p className="mb-3 text-xs tracking-[0.25em] text-[#e9dfaa]">
            EDITOR&apos;S CHOICE
          </p>

          <h3 className="text-2xl font-black sm:text-4xl">
            انتخابی فراتر از ترند
          </h3>

          <p className="mt-3 max-w-md text-sm leading-7 text-white/80">
            بعضی انتخاب‌ها همیشه خاص می‌مونن؛
            مجموعه‌ای برای کسانی که به جزئیات اهمیت می‌دن.
          </p>

          <a
            href="#products"
            className="mt-6 inline-flex items-center gap-3 rounded-full bg-[#e9dfaa] px-6 py-3 text-xs font-bold text-[#292b25] transition hover:bg-white"
          >
            مشاهده محصولات <span>←</span>
          </a>
        </div>
      </div>
    </section>
  );
}
