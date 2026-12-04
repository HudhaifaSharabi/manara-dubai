"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from "react";

type PortfolioContextValue = {
  favorites: string[];
  compareIds: string[];
  isFavorite: (id: string) => boolean;
  isCompared: (id: string) => boolean;
  toggleFavorite: (id: string) => void;
  toggleCompare: (id: string) => void;
  clearCompare: () => void;
};

const PortfolioContext = createContext<PortfolioContextValue | undefined>(
  undefined,
);

const FAV_KEY = "manara-favorites";
const COMPARE_KEY = "manara-compare";
const MAX_COMPARE = 3;

export function PortfolioProvider({ children }: { children: ReactNode }) {
  const [favorites, setFavorites] = useState<string[]>([]);
  const [compareIds, setCompareIds] = useState<string[]>([]);

  useEffect(() => {
    const frameId = window.requestAnimationFrame(() => {
      try {
        const savedFavs = window.localStorage.getItem(FAV_KEY);
        if (savedFavs) {
          const parsed = JSON.parse(savedFavs);
          if (Array.isArray(parsed)) setFavorites(parsed);
        }
        const savedCompare = window.localStorage.getItem(COMPARE_KEY);
        if (savedCompare) {
          const parsed = JSON.parse(savedCompare);
          if (Array.isArray(parsed)) setCompareIds(parsed.slice(0, MAX_COMPARE));
        }
      } catch {
        // Ignore storage errors
      }
    });
    return () => window.cancelAnimationFrame(frameId);
  }, []);

  const persist = (key: string, value: string[]) => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage errors
    }
  };

  const toggleFavorite = useCallback((id: string) => {
    setFavorites((prev) => {
      const next = prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id];
      persist(FAV_KEY, next);
      return next;
    });
  }, []);

  const toggleCompare = useCallback((id: string) => {
    setCompareIds((prev) => {
      let next: string[];
      if (prev.includes(id)) {
        next = prev.filter((item) => item !== id);
      } else if (prev.length >= MAX_COMPARE) {
        // Replace oldest compared residence cleanly so button always responds
        next = [...prev.slice(1), id];
      } else {
        next = [...prev, id];
      }
      persist(COMPARE_KEY, next);
      return next;
    });
  }, []);

  const clearCompare = useCallback(() => {
    setCompareIds([]);
    persist(COMPARE_KEY, []);
  }, []);

  const isFavorite = useCallback(
    (id: string) => favorites.includes(id),
    [favorites],
  );

  const isCompared = useCallback(
    (id: string) => compareIds.includes(id),
    [compareIds],
  );

  return (
    <PortfolioContext.Provider
      value={{
        favorites,
        compareIds,
        isFavorite,
        isCompared,
        toggleFavorite,
        toggleCompare,
        clearCompare,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio() {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error("usePortfolio must be used within a PortfolioProvider");
  }
  return ctx;
}
