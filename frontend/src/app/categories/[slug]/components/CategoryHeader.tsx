
import Link from "next/link";

type CategoryHeaderProps = {
  title: string;
};

export default function CategoryHeader({
  title,
}: CategoryHeaderProps) {
  return (
    <header className="flex shrink-0 items-center">
      <Link
        href="/"
        className="group inline-flex items-center gap-1.5 rounded-full border border-[#ded9ca] bg-[#fbf9f4] px-3 py-2 text-xs font-semibold text-[#596747] transition-all duration-200 hover:border-[#687F45] hover:bg-[#354832] hover:text-white"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="transition-transform group-hover:-translate-x-0.5"
        >
          <path d="M19 12H5" />
          <path d="m12 19-7-7 7-7" />
        </svg>

        بازگشت به صفحه اصلی
      </Link>
    </header>
  );
}
