"use client";

import Link from "next/link";
import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import Magnetic from "./components/ui/Magnetic";
import { useLanguage } from "./context/LanguageContext";
import { ArchArrowUpRight } from "./components/ui/ArchitecturalIcons";

export default function NotFound() {
  const { isArabic } = useLanguage();

  return (
    <div className="relative min-h-screen bg-espresso">
      <Navbar initialSurface="light" />

      <main className="relative z-10 flex min-h-[88svh] items-center justify-center bg-travertine travertine-grain text-espresso md:rounded-b-[36px] shadow-[0_36px_90px_-24px_rgba(22,20,18,0.65)] px-6 pt-28 pb-20">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-mono text-xs tracking-[0.28em] text-bronze uppercase">
            {isArabic ? "خطأ 404 · الصفحة غير موجودة" : "ERROR 404 · NOT FOUND"}
          </p>

          <p
            aria-hidden="true"
            className="font-editorial mt-4 text-[24vw] sm:text-[11rem] font-light leading-[0.85] text-espresso/12 select-none"
          >
            404
          </p>

          <h1 className="font-editorial -mt-4 sm:-mt-8 text-3xl sm:text-5xl font-normal text-espresso leading-tight">
            {isArabic
              ? "هذه الصفحة غير متاحة حالياً."
              : "This Residence Is Off-Market."}
          </h1>

          <p className="mx-auto mt-4 max-w-md text-sm sm:text-base leading-relaxed text-umber">
            {isArabic
              ? "ربما تم نقل الرابط أو بيع العقار. يمكنك العودة للرئيسية أو استكشاف مجموعتنا الكاملة في دبي."
              : "The link may have moved or the estate has been privately acquired. Return home or explore our available Dubai collection."}
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <Magnetic strength={0.22}>
              <Link
                href="/"
                className="inline-flex items-center gap-2 rounded-full bg-espresso px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-travertine transition hover:bg-bronze"
              >
                <span>{isArabic ? "العودة للرئيسية" : "Return Home"}</span>
                <ArchArrowUpRight className="h-4 w-4" />
              </Link>
            </Magnetic>

            <Magnetic strength={0.22}>
              <Link
                href="/properties"
                className="inline-flex items-center gap-2 rounded-full border border-espresso/20 bg-alabaster px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.16em] text-espresso transition hover:border-bronze hover:text-bronze"
              >
                <span>
                  {isArabic ? "استعراض عقارات دبي" : "Explore Dubai Map"}
                </span>
              </Link>
            </Magnetic>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
