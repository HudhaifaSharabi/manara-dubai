"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import type { Locale } from "../data/translations";

export type CurrencyCode = "AED" | "USD" | "SAR" | "EUR";

type CurrencyMeta = {
  code: CurrencyCode;
  rateFromAed: number;
  labelEn: string;
  labelAr: string;
};

export const CURRENCIES: Record<CurrencyCode, CurrencyMeta> = {
  AED: { code: "AED", rateFromAed: 1, labelEn: "AED", labelAr: "د.إ" },
  USD: { code: "USD", rateFromAed: 0.2723, labelEn: "USD", labelAr: "دولار" },
  SAR: { code: "SAR", rateFromAed: 1.0211, labelEn: "SAR", labelAr: "ر.س" },
  EUR: { code: "EUR", rateFromAed: 0.2512, labelEn: "EUR", labelAr: "يورو" },
};

export const CURRENCY_LIST: CurrencyCode[] = ["AED", "USD", "SAR", "EUR"];

type CurrencyContextValue = {
  currency: CurrencyCode;
  setCurrency: (next: CurrencyCode) => void;
  formatPrice: (priceAed: number, locale: Locale) => string;
};

const CurrencyContext = createContext<CurrencyContextValue | undefined>(
  undefined,
);

const STORAGE_KEY = "manara-currency";

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrencyState] = useState<CurrencyCode>("AED");

  useEffect(() => {
    const frameId = window.requestAnimationFrame(() => {
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY) as CurrencyCode | null;
        if (saved && saved in CURRENCIES) {
          setCurrencyState(saved);
        }
      } catch {
        // Ignore storage restrictions
      }
    });
    return () => window.cancelAnimationFrame(frameId);
  }, []);

  const setCurrency = useCallback((next: CurrencyCode) => {
    setCurrencyState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  const formatPrice = useCallback(
    (priceAed: number, locale: Locale) => {
      const meta = CURRENCIES[currency];
      // Round cleanly to nearest 10,000 for luxury readability when converted
      const raw = priceAed * meta.rateFromAed;
      const converted =
        currency === "AED" ? raw : Math.round(raw / 10000) * 10000;
      const formattedNum = converted.toLocaleString("en-US");

      if (locale === "ar") {
        return `${formattedNum} ${meta.labelAr}`;
      }
      return `${meta.labelEn} ${formattedNum}`;
    },
    [currency],
  );

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency, formatPrice }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const ctx = useContext(CurrencyContext);
  if (!ctx) {
    throw new Error("useCurrency must be used within a CurrencyProvider");
  }
  return ctx;
}
