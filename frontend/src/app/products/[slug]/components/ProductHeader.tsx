
import Link from "next/link";

type ProductHeaderProps = {
  name: string;
  categoryName?: string;
  price: number | string;
  isActive?: boolean;
};

export default function ProductHeader({
  name,
  categoryName,
  isActive,
}: ProductHeaderProps) {
  return (
    <header className="mb-5">
      <nav className="mb-5 flex flex-wrap items-center gap-2 text-xs text-[#858579]">
        <Link href="/" className="transition hover:text-[#687F45]">
          خانه
        </Link>

        <span className="text-[#c6c0b4]">/</span>

        <span>{categoryName || "محصولات"}</span>

        <span className="text-[#c6c0b4]">/</span>

        <span className="font-semibold text-[#44483a]">
          {name}
        </span>
      </nav>

      <h1 className="text-2xl font-black leading-[1.7] tracking-tight text-[#292b25] sm:text-3xl lg:text-[34px]">
        {name}
      </h1>

      {isActive === false && (
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-bold text-red-700">
          <span>!</span>
          این محصول در حال حاضر غیرفعال است.
        </div>
      )}
    </header>
  );
}
