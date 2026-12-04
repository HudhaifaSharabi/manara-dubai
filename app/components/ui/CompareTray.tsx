"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArchCompareIcon,
  ArchCloseIcon,
  ArchArrowUpRight,
  Spatial360Icon,
} from "./ArchitecturalIcons";
import { usePortfolio } from "../../context/PortfolioContext";
import { useLanguage } from "../../context/LanguageContext";
import { useCurrency } from "../../context/CurrencyContext";
import { properties } from "../../data/properties";

export default function CompareTray() {
  const { compareIds, toggleCompare, clearCompare } = usePortfolio();
  const { locale, isArabic } = useLanguage();
  const { formatPrice } = useCurrency();
  const [modalOpen, setModalOpen] = useState(false);

  const selectedResidences = compareIds
    .map((id) => properties.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  if (selectedResidences.length === 0) return null;

  return (
    <>
      {/* Floating Luxury Espresso Compare Capsule */}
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
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className={`rounded-full bg-bronze px-4 py-2 text-xs font-semibold text-travertine transition hover:bg-bronze-hover cursor-pointer whitespace-nowrap ${
                isArabic ? "tracking-normal" : "tracking-[0.12em] uppercase"
              }`}
            >
              {isArabic
                ? `قارن (${selectedResidences.length})`
                : `Compare (${selectedResidences.length})`}
            </button>
          </div>
        </div>
      </div>

      {/* Built-in Side-by-Side Luxury Comparison Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setModalOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-espresso/85 p-4 md:p-8 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-3xl border border-espresso/15 bg-travertine p-6 md:p-9 text-espresso shadow-2xl"
          >
            <div className="flex items-center justify-between gap-4 border-b border-espresso/12 pb-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-bronze">
                  {isArabic ? "مقارنة المساكن الخاصة" : "PRIVATE RESIDENCE COMPARISON"}
                </p>
                <h3 className="font-editorial mt-1 text-3xl text-espresso">
                  {isArabic
                    ? "مقارنة جانبية دقيقة"
                    : "Side-by-Side Architectural Overview"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-espresso/15 bg-alabaster text-espresso hover:border-bronze hover:text-bronze cursor-pointer"
              >
                <ArchCloseIcon className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-7 grid gap-6 md:grid-cols-3">
              {selectedResidences.map((prop) => (
                <div
                  key={prop.id}
                  className="flex flex-col overflow-hidden rounded-2xl border border-espresso/10 bg-alabaster"
                >
                  <div className="relative aspect-[16/10] w-full">
                    <Image
                      src={prop.image}
                      alt={prop.title[locale]}
                      fill
                      className="object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => toggleCompare(prop.id)}
                      className="absolute end-3 top-3 inline-flex h-7 w-7 items-center justify-center rounded-full bg-espresso/75 text-travertine hover:bg-bronze cursor-pointer"
                    >
                      <ArchCloseIcon className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <p className="text-[11px] uppercase tracking-[0.16em] text-bronze">
                      {prop.location[locale]}
                    </p>
                    <h4 className="font-editorial mt-1 text-2xl text-espresso">
                      {prop.title[locale]}
                    </h4>
                    <p className="font-editorial mt-3 text-xl font-semibold text-espresso">
                      {formatPrice(prop.priceAed, locale)}
                    </p>

                    <dl className="mt-4 space-y-2.5 border-t border-espresso/10 pt-4 text-xs">
                      <div className="flex justify-between">
                        <dt className="text-umber">
                          {isArabic ? "العائد المتوقع" : "Est. Annual Yield"}
                        </dt>
                        <dd className="font-semibold text-bronze">
                          ~{prop.estimatedYieldPct}%
                        </dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-umber">
                          {isArabic ? "غرف النوم" : "Bedrooms"}
                        </dt>
                        <dd className="font-medium text-espresso">{prop.beds}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-umber">
                          {isArabic ? "الحمامات" : "Bathrooms"}
                        </dt>
                        <dd className="font-medium text-espresso">{prop.baths}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-umber">
                          {isArabic ? "المساحة المبنية" : "Built-up Area"}
                        </dt>
                        <dd className="font-medium text-espresso">
                          {prop.areaSqFt.toLocaleString()}{" "}
                          {isArabic ? "قدم²" : "sq.ft"}
                        </dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-umber">
                          {isArabic ? "الحالة" : "Status"}
                        </dt>
                        <dd className="font-medium text-espresso">
                          {prop.status[locale]}
                        </dd>
                      </div>
                    </dl>

                    <div className="mt-5 flex items-center gap-2 pt-2">
                      <Link
                        href={`/property/${prop.id}`}
                        onClick={() => setModalOpen(false)}
                        className="flex-1 inline-flex items-center justify-center gap-1 rounded-full bg-espresso px-3.5 py-2 text-xs font-medium text-travertine hover:bg-bronze"
                      >
                        <span>{isArabic ? "التفاصيل" : "Details"}</span>
                        <ArchArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                      <Link
                        href={prop.tourUrl}
                        className="inline-flex items-center justify-center rounded-full border border-espresso/15 bg-travertine p-2 text-espresso hover:border-bronze hover:text-bronze"
                        aria-label="360 Tour"
                      >
                        <Spatial360Icon className="h-4 w-4 text-bronze" />
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
