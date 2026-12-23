
"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

type FavoritesContextType = {
  favoriteIds: number[];
  isFavorite: (productId: number) => boolean;
  toggleFavorite: (productId: number) => Promise<boolean>;
  loadingIds: number[];
};

const FavoritesContext = createContext<FavoritesContextType | null>(null);

export function FavoritesProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [favoriteIds, setFavoriteIds] = useState<number[]>([]);
  const [loadingIds, setLoadingIds] = useState<number[]>([]);

  const loadFavorites = useCallback(async () => {
    try {
      const response = await fetch("/api/favorites/", {
        cache: "no-store",
      });

      if (!response.ok) {
        setFavoriteIds([]);
        return;
      }

      const data = await response.json();
      const favorites = Array.isArray(data)
        ? data
        : data.results || [];

      const ids = favorites
        .map(
          (item: {
            product?: number;
            product_details?: { id: number };
          }) => Number(item.product_details?.id ?? item.product)
        )
        .filter((id: number) => Number.isFinite(id));

      setFavoriteIds(ids);
    } catch {
      setFavoriteIds([]);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadFavorites();
    }, 0);

    return () => clearTimeout(timer);
  }, [loadFavorites]);

  const isFavorite = useCallback(
    (productId: number) => favoriteIds.includes(productId),
    [favoriteIds]
  );

  const toggleFavorite = useCallback(
    async (productId: number) => {
      if (loadingIds.includes(productId)) return false;

      const currentlyFavorite = favoriteIds.includes(productId);

      setLoadingIds((previous) => [...previous, productId]);

      try {
        const response = currentlyFavorite
          ? await fetch(`/api/favorites/${productId}/`, {
              method: "DELETE",
            })
          : await fetch("/api/favorites/", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
              },
              body: JSON.stringify({ product: productId }),
            });

        if (!response.ok) {
          const data = await response.json().catch(() => null);

          if (response.status === 401) {
            alert(
              "برای استفاده از علاقه‌مندی‌ها ابتدا وارد حساب کاربری شوید."
            );
          } else {
            alert(data?.detail || "تغییر علاقه‌مندی انجام نشد.");
          }

          return false;
        }

        setFavoriteIds((previous) =>
          currentlyFavorite
            ? previous.filter((id) => id !== productId)
            : [...previous, productId]
        );

        return true;
      } catch {
        alert("ارتباط با سرور برقرار نشد.");
        return false;
      } finally {
        setLoadingIds((previous) =>
          previous.filter((id) => id !== productId)
        );
      }
    },
    [favoriteIds, loadingIds]
  );

  return (
    <FavoritesContext.Provider
      value={{
        favoriteIds,
        isFavorite,
        toggleFavorite,
        loadingIds,
      }}
    >
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const context = useContext(FavoritesContext);

  if (!context) {
    throw new Error(
      "useFavorites باید داخل FavoritesProvider استفاده شود."
    );
  }

  return context;
}
