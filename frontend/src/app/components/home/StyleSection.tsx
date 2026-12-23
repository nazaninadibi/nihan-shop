
import Image from "next/image";

export default function StyleSection() {
  return (
    <section
      id="style-inspiration"
      className="mx-auto max-w-[1600px] px-3 pb-16 sm:px-6 sm:pb-24"
    >
      <div className="mb-8 text-center">
        <p className="mb-2 text-[10px] tracking-[0.3em] text-[#85856a]">
          STYLE INSPIRATION
        </p>

        <h2 className="text-2xl font-black text-[#292b25] sm:text-3xl">
          الهام از استایل‌ها
        </h2>

        <p className="mt-3 text-sm text-[#85856a]">
          برای استایل بعدی خودت ایده بگیر
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <a
          href="#products"
          className="group relative min-h-[300px] overflow-hidden rounded-2xl bg-[#77766e] sm:min-h-[390px]"
        >
          <Image
            src="/images/home/styles/style1.jpg"
            alt="استایل مینیمال"
            fill
            sizes="(max-width: 640px) 100vw, 33vw"
            className="object-cover transition duration-700 group-hover:scale-105"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />

          <div className="absolute bottom-0 p-6 text-white">
            <h3 className="text-xl font-bold">سادگی مینیمال</h3>
            <p className="mt-2 text-xs text-white/80">
              زیبایی در سادگی است
            </p>
          </div>
        </a>

        <a
          href="#products"
          className="group relative min-h-[300px] overflow-hidden rounded-2xl bg-[#77766e] sm:min-h-[390px]"
        >
          <Image
            src="/images/home/styles/style2.jpg"
            alt="استایل روزمره"
            fill
            sizes="(max-width: 640px) 100vw, 33vw"
            className="object-cover transition duration-700 group-hover:scale-105"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />

          <div className="absolute bottom-0 p-6 text-white">
            <h3 className="text-xl font-bold">ظرافت روزمره</h3>
            <p className="mt-2 text-xs text-white/80">
              راحت، خاص و دوست‌داشتنی
            </p>
          </div>
        </a>

        <a
          href="#products"
          className="group relative min-h-[300px] overflow-hidden rounded-2xl bg-[#77766e] sm:min-h-[390px]"
        >
          <Image
            src="/images/home/styles/style3.jpg"
            alt="استایل شیک و رسمی"
            fill
            sizes="(max-width: 640px) 100vw, 33vw"
            className="object-cover transition duration-700 group-hover:scale-105"
          />

          <div className="absolute bottom-0 p-6 text-white">
            <h3 className="text-xl font-bold">شیک و ماندگار</h3>
            <p className="mt-2 text-xs text-white/80">
              برای لحظه‌های خاص
            </p>
          </div>
        </a>
      </div>
    </section>
  );
}
