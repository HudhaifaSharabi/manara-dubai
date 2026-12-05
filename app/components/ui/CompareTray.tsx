"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArchCompareIcon,
  ArchCloseIcon,
  ArchArrowUpRight,
} from "./ArchitecturalIcons";
import { usePortfolio } from "../../context/PortfolioContext";
import { useLanguage } from "../../context/LanguageContext";
import { properties } from "../../data/properties";

export default function CompareTray() {
  const { compareIds, toggleCompare, clearCompare } = usePortfolio();
  const { locale, isArabic } = useLanguage();

  const selectedResidences = compareIds
    .map((id) => properties.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  if (selectedResidences.length === 0) return null;

  return (
    <div className="fixed bottom-5 left-1/2 z-40 w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 rounded-full border border-bronze/40 bg-espresso/92 px-4 py-2.5 text-travertine shadow-[0_24px_70px_-18px_rgba(22,20,18,0.85)] backdrop-blur-xl">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-bronze/20 text-bronze-light">
            <ArchCompareIcon className="h-4 w-4" />
          </span>

          <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide">
            {selectedResidences.map((prop) => (
              <div
                key={prop.id}
                className="inline-flex items-center gap-2 rounded-full border border-travertine/15 bg-espresso-soft pe-2 ps-1 py-1 text-xs shrink-0"
              >
                <div className="relative h-6 w-6 overflow-hidden rounded-full">
                  <Image
                    src={prop.image}
                    alt={prop.title[locale]}
                    fill
                    className="object-cover"
                  />
                </div>
                <span className="max-w-[110px] truncate text-travertine/85">
                  {prop.enclave[locale]}
                </span>
                <button
                  type="button"
                  onClick={() => toggleCompare(prop.id)}
                  aria-label="Remove from compare"
                  className="text-travertine/45 hover:text-travertine cursor-pointer"
                >
                  <ArchCloseIcon className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={clearCompare}
            className="hidden sm:inline-block px-2.5 py-1.5 text-xs text-travertine/55 hover:text-travertine cursor-pointer"
          >
            {isArabic ? "مسح" : "Clear"}
          </button>
          <Link
            href={`/compare?ids=${compareIds.join(",")}`}
            className={`inline-flex items-center gap-1.5 rounded-full bg-bronze px-4 py-2 text-xs font-semibold text-travertine transition hover:bg-bronze-hover whitespace-nowrap ${
              isArabic ? "tracking-normal" : "tracking-[0.12em] uppercase"
            }`}
          >
            <span>
              {isArabic
                ? `قارن (${selectedResidences.length})`
                : `Compare (${selectedResidences.length})`}
            </span>
            <ArchArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
