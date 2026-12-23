
import Image from "next/image";
import Link from "next/link";
import type { Category } from "@/types/product";

type CategorySectionProps = {
  categories: Category[];
  getProductImage: (image?: string | null) => string;
};

export default function CategorySection({
  categories,
  getProductImage,
}: CategorySectionProps) {
  return (
    <section className="mx-auto grid max-w-[1600px] grid-cols-1 gap-3 px-3 py-5 sm:grid-cols-3 sm:px-6 sm:py-7">
      {categories
        .filter((item) => item.parent === null)
        .slice(0, 3)
        .map((item) => (
          <Link
            key={item.id}
            href={`/categories/${item.slug}`}
            className="group relative flex min-h-40 items-end overflow-hidden rounded-2xl bg-[#d8d0c4] p-4 sm:min-h-56 sm:p-5"
          >
            <Image
              src={getProductImage(item.image)}
              alt={item.name}
              fill
              unoptimized
              sizes="(max-width: 640px) 100vw, 33vw"
              className="object-cover transition duration-500 group-hover:scale-105"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />

            <span className="relative text-lg font-bold text-white">
              {item.name}
              <span className="mr-2 text-sm">←</span>
            </span>
          </Link>
        ))}
    </section>
  );
}
