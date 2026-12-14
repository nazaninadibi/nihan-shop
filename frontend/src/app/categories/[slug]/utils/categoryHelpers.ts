
const FALLBACK_IMAGE = "/images/hero.png";

export const preferredCategoryOrder = [
  "لباس",
  "کیف",
  "کفش",
  "اکسسوری",
];

export function getProductImage(image?: string | null): string {
  if (!image) return FALLBACK_IMAGE;

  if (image.startsWith("http://") || image.startsWith("https://")) {
    return image;
  }

  const backendUrl =
    process.env.NEXT_PUBLIC_DJANGO_API_URL || "http://127.0.0.1:8000";

  return `${backendUrl}${image.startsWith("/") ? "" : "/"}${image}`;
}

export function formatPrice(value: number | string): string {
  return new Intl.NumberFormat("fa-IR").format(Number(value));
}

export function sortSubcategories<T extends { name: string }>(
  categories: T[]
): T[] {
  return [...categories].sort((a, b) => {
    const indexA = preferredCategoryOrder.indexOf(a.name);
    const indexB = preferredCategoryOrder.indexOf(b.name);

    const orderA = indexA === -1 ? 999 : indexA;
    const orderB = indexB === -1 ? 999 : indexB;

    return orderA - orderB;
  });
}
