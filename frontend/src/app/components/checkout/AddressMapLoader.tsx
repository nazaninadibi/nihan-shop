
"use client";

import dynamic from "next/dynamic";

type AddressMapProps = {
  selectedPosition: {
    lat: number;
    lng: number;
  } | null;
  onSelectPosition: (position: {
    lat: number;
    lng: number;
  }) => void;
};

const AddressMap = dynamic<AddressMapProps>(
  () => import("@/app/components/checkout/AddressMap"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[320px] items-center justify-center rounded-2xl bg-[#f7f6f1] text-sm text-[#858779] sm:h-[380px]">
        در حال بارگذاری نقشه...
      </div>
    ),
  }
);

export default function AddressMapLoader({
  selectedPosition,
  onSelectPosition,
}: AddressMapProps) {
  return (
    <AddressMap
      selectedPosition={selectedPosition}
      onSelectPosition={onSelectPosition}
    />
  );
}
