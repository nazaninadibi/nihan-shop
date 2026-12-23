
"use client";

import { useMemo, useState } from "react";
import ProductQuantity from "./ProductQuantity";
import ProductVariants from "./ProductVariants";
import ProductHeader from "./ProductHeader";
import ProductStock from "./ProductStock";

type ProductVariant = {
  id: number;
  size?: string | null;
  color?: string | null;
  stock?: number;
  price?: string | number | null;
  final_price?: string | number | null;
};

type ProductInfoData = {
  id: number;
  name: string;
  slug?: string;
  category_name?: string;
  description?: string;
  price: string | number;
  original_price?: string | number | null;
  stock: number;
  is_active?: boolean;
  variants?: ProductVariant[];
};

type ProductInfoProps = {
  product: ProductInfoData;
};

function formatPrice(value: number | string | null | undefined) {
  const amount = Number(value ?? 0);

  if (!Number.isFinite(amount)) return "۰";

  return new Intl.NumberFormat("fa-IR", {
    maximumFractionDigits: 0,
  }).format(amount);
}

function getVariantPrice(
  variant: ProductVariant | null,
  product: ProductInfoData
) {
  return variant?.final_price ?? variant?.price ?? product.price;
}

function getStock(variant?: ProductVariant | null) {
  return Math.max(0, Number(variant?.stock ?? 0));
}

function uniqueValues(values: (string | null | undefined)[]) {
  return Array.from(
    new Set(
      values
        .map((value) => (value ?? "").trim())
        .filter(Boolean)
    )
  );
}

export default function ProductInfo({ product }: ProductInfoProps) {
  const variants = useMemo(
    () => product.variants || [],
    [product.variants]
  );

  const hasVariants = variants.length > 0;

  const colors = useMemo(
    () => uniqueValues(variants.map((variant) => variant.color)),
    [variants]
  );

  const sizes = useMemo(
    () => uniqueValues(variants.map((variant) => variant.size)),
    [variants]
  );

  const firstAvailable = variants.find(
    (variant) =>
      product.is_active !== false && getStock(variant) > 0
  );

  const [selectedColor, setSelectedColor] = useState(
    (firstAvailable?.color || variants[0]?.color || "").trim()
  );

  const [selectedSize, setSelectedSize] = useState(
    (firstAvailable?.size || variants[0]?.size || "").trim()
  );

  const [quantity, setQuantity] = useState(1);
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [cartMessage, setCartMessage] = useState("");
  const [cartMessageType, setCartMessageType] = useState<
    "success" | "error"
  >("success");

  const selectedVariant = useMemo(() => {
    if (!hasVariants) return null;

    return (
      variants.find(
        (variant) =>
          (variant.color || "").trim() === selectedColor &&
          (variant.size || "").trim() === selectedSize
      ) || null
    );
  }, [variants, hasVariants, selectedColor, selectedSize]);

  const availableStock = hasVariants
    ? getStock(selectedVariant)
    : Math.max(0, Number(product.stock ?? 0));

  const price = getVariantPrice(selectedVariant, product);

  const currentPrice = Number(price ?? 0);
  const originalPrice = Number(product.original_price ?? 0);

  const hasDiscount =
    Number.isFinite(currentPrice) &&
    Number.isFinite(originalPrice) &&
    originalPrice > currentPrice &&
    currentPrice > 0;

  const discountPercent = hasDiscount
    ? Math.round(((originalPrice - currentPrice) / originalPrice) * 100)
    : 0;

  const savedAmount = hasDiscount
    ? originalPrice - currentPrice
    : 0;

  const canBuy = Boolean(
    product &&
      product.is_active !== false &&
      (hasVariants
        ? selectedVariant && availableStock > 0
        : availableStock > 0)
  );

  const hasColorOptions = colors.length > 0;
  const hasSizeOptions = sizes.length > 0;

  function isColorAvailable(color: string) {
    if (product.is_active === false) return false;

    return variants.some(
      (variant) =>
        (variant.color || "").trim() === color &&
        getStock(variant) > 0
    );
  }

  function isSizeAvailable(size: string) {
    if (product.is_active === false) return false;

    return variants.some((variant) => {
      const sameSize = (variant.size || "").trim() === size;
      const sameColor =
        !selectedColor ||
        (variant.color || "").trim() === selectedColor;

      return sameSize && sameColor && getStock(variant) > 0;
    });
  }

  function handleColorChange(color: string) {
    if (!isColorAvailable(color)) return;

    setSelectedColor(color);
    setQuantity(1);
    setCartMessage("");

    const currentCombination = variants.find(
      (variant) =>
        (variant.color || "").trim() === color &&
        (variant.size || "").trim() === selectedSize &&
        getStock(variant) > 0
    );

    if (currentCombination) return;

    const firstAvailableForColor = variants.find(
      (variant) =>
        (variant.color || "").trim() === color &&
        getStock(variant) > 0
    );

    if (firstAvailableForColor) {
      setSelectedSize(
        (firstAvailableForColor.size || "").trim()
      );
    }
  }

  function handleSizeChange(size: string) {
    if (!isSizeAvailable(size)) return;

    setSelectedSize(size);
    setQuantity(1);
    setCartMessage("");
  }

  async function handleAddToCart() {
    if (!canBuy || isAddingToCart) return;

    setIsAddingToCart(true);
    setCartMessage("");

    try {
      const response = await fetch("/api/cart/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          product: product.id,
          variant: selectedVariant?.id ?? null,
          quantity,
        }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          response.status === 401
            ? "برای افزودن محصول ابتدا وارد حساب کاربری شوید."
            : data?.detail || "افزودن محصول به سبد خرید ناموفق بود."
        );
      }

      window.dispatchEvent(new Event("cart-changed"));

      setCartMessageType("success");
      setCartMessage("محصول با موفقیت به سبد خرید اضافه شد.");
    } catch (error) {
      setCartMessageType("error");
      setCartMessage(
        error instanceof Error
          ? error.message
          : "ارتباط با سرور برقرار نشد."
      );
    } finally {
      setIsAddingToCart(false);
    }
  }

  return (
    <div className="w-full py-1">
      <ProductHeader
        name={product.name}
        categoryName={product.category_name}
        price={price}
        isActive={product.is_active}
      />

      {/* قیمت محصول و تخفیف */}
      <section className="mt-5 rounded-2xl border border-[#dfe4d5] bg-[#eef0e7] px-5 py-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="mb-2 text-sm font-bold text-[#747968]">
              قیمت محصول
            </p>

            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-2">
              <span className="text-2xl font-black tracking-tight text-[#174D35] sm:text-3xl">
                {formatPrice(price)}
              </span>

              <span className="text-sm font-bold text-[#68764f] sm:text-base">
                تومان
              </span>

              {hasDiscount && (
                <span className="text-xl font-black text-[#454a3d] line-through decoration-[#c46b61] decoration-[3px] sm:text-2xl">
                  {formatPrice(originalPrice)}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-full bg-white px-3.5 py-2 text-xs font-bold text-[#5f7049] sm:text-sm">
            <span className="h-2 w-2 rounded-full bg-[#71884f]" />
            {canBuy ? "آماده سفارش" : "در حال حاضر ناموجود"}
          </div>
        </div>

        {hasDiscount && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#d8dfce] pt-3">
            <div className="flex items-center gap-2">
              <span className="rounded-lg bg-[#174D35] px-3 py-1.5 text-sm font-black text-white">
                {formatPrice(discountPercent)}٪ تخفیف
              </span>

              <span className="text-xs font-bold text-[#526a45] sm:text-sm">
                پیشنهاد ویژه نیهان
              </span>
            </div>

            <p className="text-xs font-extrabold text-[#174D35] sm:text-sm">
              {formatPrice(savedAmount)} تومان کمتر پرداخت می‌کنید
            </p>
          </div>
        )}
      </section>

      {/* انتخاب رنگ و سایز */}
      <ProductVariants
        colors={colors}
        sizes={sizes}
        selectedColor={selectedColor}
        selectedSize={selectedSize}
        hasVariants={hasVariants}
        hasColorOptions={hasColorOptions}
        hasSizeOptions={hasSizeOptions}
        isColorAvailable={isColorAvailable}
        isSizeAvailable={isSizeAvailable}
        onColorChange={handleColorChange}
        onSizeChange={handleSizeChange}
      />

      {/* موجودی تنوع انتخاب‌شده */}
      <ProductStock
        hasVariants={hasVariants}
        selectedVariantExists={Boolean(selectedVariant)}
        selectedColor={selectedColor}
        selectedSize={selectedSize}
        availableStock={availableStock}
        formatPrice={formatPrice}
      />

      {/* تعداد و افزودن به سبد خرید */}
      <ProductQuantity
        price={price}
        quantity={quantity}
        setQuantity={setQuantity}
        availableStock={availableStock}
        canBuy={canBuy}
        isActive={product.is_active}
        onAddToCart={handleAddToCart}
        isAddingToCart={isAddingToCart}
      />

      {cartMessage && (
        <p
          role="status"
          className={`mt-4 rounded-xl px-4 py-3 text-center text-sm font-bold ${
            cartMessageType === "success"
              ? "bg-[#edf2e8] text-[#526a45]"
              : "bg-red-50 text-red-700"
          }`}
        >
          {cartMessage}
        </p>
      )}
    </div>
  );
}
