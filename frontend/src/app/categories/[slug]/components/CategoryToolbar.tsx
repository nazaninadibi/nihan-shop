
type CategoryToolbarProps = {
  productCount: number;
  children: React.ReactNode;
};

export default function CategoryToolbar({
  children,
}: CategoryToolbarProps) {
  return (
    <div className="w-full min-w-0 overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:overflow-visible">
      <div className="flex w-max min-w-full flex-nowrap items-center gap-2 sm:w-full sm:flex-wrap">
        {children}
      </div>
    </div>
  );
}
