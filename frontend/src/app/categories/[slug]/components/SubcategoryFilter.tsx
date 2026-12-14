
type Subcategory = {
  id: number;
  name: string;
  slug: string;
};

type SubcategoryFilterProps = {
  subcategories: Subcategory[];
  selectedCategorySlug: string;
  onSelect: (slug: string) => void;
};

export default function SubcategoryFilter({
  subcategories,
  selectedCategorySlug,
  onSelect,
}: SubcategoryFilterProps) {
  return (
    <nav
      aria-label="فیلتر دسته‌بندی محصولات"
      className="flex min-w-0 flex-nowrap items-center gap-1 sm:gap-1.5"
    >
      <button
        type="button"
        onClick={() => onSelect("all")}
        aria-pressed={selectedCategorySlug === "all"}
        className={`shrink-0 whitespace-nowrap rounded-lg border px-2 py-1.5 text-[10px] font-bold transition-all duration-200 sm:px-3.5 sm:py-2 sm:text-xs ${
          selectedCategorySlug === "all"
            ? "border-white/70 bg-[#71845d]/25 text-[#354832] shadow-sm backdrop-blur-md ring-1 ring-white/50"
            : "border-[#e2ded2] bg-[#fbf9f4] text-[#626354] hover:border-[#87916b] hover:bg-[#edf0e7] hover:text-[#354832]"
        }`}
      >
        همه محصولات
      </button>

      {subcategories.map((subcategory) => {
        const isSelected =
          selectedCategorySlug === subcategory.slug;

        return (
          <button
            key={subcategory.id}
            type="button"
            onClick={() => onSelect(subcategory.slug)}
            aria-pressed={isSelected}
            className={`shrink-0 whitespace-nowrap rounded-lg border px-2 py-1.5 text-[10px] font-bold transition-all duration-200 sm:px-3.5 sm:py-2 sm:text-xs ${
              isSelected
                ? "border-white/70 bg-[#71845d]/25 text-[#354832] shadow-sm backdrop-blur-md ring-1 ring-white/50"
                : "border-[#e2ded2] bg-[#fbf9f4] text-[#626354] hover:border-[#87916b] hover:bg-[#edf0e7] hover:text-[#354832]"
            }`}
          >
            {subcategory.name}
          </button>
        );
      })}
    </nav>
  );
}
