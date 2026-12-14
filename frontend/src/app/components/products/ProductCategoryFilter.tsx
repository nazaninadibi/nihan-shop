
"use client";

type ProductCategoryFilterProps = {
  categories: string[];
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
};

export default function ProductCategoryFilter({
  categories,
  selectedCategory,
  onCategoryChange,
}: ProductCategoryFilterProps) {
  const options = ["همه محصولات", ...categories];

  return (
    <div
      className="
        w-full min-w-0
        overflow-x-auto overflow-y-hidden
        overscroll-x-contain
        [scrollbar-width:none]
        [&::-webkit-scrollbar]:hidden
        sm:w-auto
      "
    >
      <div className="flex w-max min-w-full flex-nowrap items-center gap-1.5">
        {options.map((category) => {
          const value =
            category === "همه محصولات" ? "all" : category;

          const isSelected = selectedCategory === value;

          return (
            <button
              key={value}
              type="button"
              onClick={() => onCategoryChange(value)}
              aria-pressed={isSelected}
              className={`shrink-0 whitespace-nowrap rounded-lg border px-2.5 py-2 text-[11px] font-bold transition-all duration-200 active:scale-[0.97] ${
                isSelected
                  ? "border-white/70 bg-[#71845d]/25 text-[#354832] shadow-sm backdrop-blur-md ring-1 ring-white/50"
                  : "border-[#e2ded2] bg-[#fbf9f4] text-[#626354] hover:border-[#87916b] hover:bg-[#edf0e7] hover:text-[#354832]"
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>
    </div>
  );
}
