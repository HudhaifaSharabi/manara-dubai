"use client";

import { useMemo, useState } from "react";
import { useLanguage } from "../../context/LanguageContext";
import { useCurrency } from "../../context/CurrencyContext";
import { ArchCalculatorIcon } from "../../components/ui/ArchitecturalIcons";

type DubaiInvestmentCalculatorProps = {
  priceAed: number;
  estimatedYieldPct: number;
};

export default function DubaiInvestmentCalculator({
  priceAed,
  estimatedYieldPct,
}: DubaiInvestmentCalculatorProps) {
  const { locale, isArabic } = useLanguage();
  const { formatPrice } = useCurrency();

  const [downPaymentPct, setDownPaymentPct] = useState(20);
  const [loanYears, setLoanYears] = useState(20);
  const [interestRate, setInterestRate] = useState(4.49);

  const calculations = useMemo(() => {
    const downPaymentAed = Math.round(priceAed * (downPaymentPct / 100));
    const loanAmountAed = Math.max(priceAed - downPaymentAed, 0);
    const dldFeeAed = Math.round(priceAed * 0.04); // Official 4% Dubai Land Department fee

    const monthlyRate = interestRate / 100 / 12;
    const totalMonths = loanYears * 12;

    let monthlyPaymentAed = 0;
    if (loanAmountAed > 0 && monthlyRate > 0) {
      const factor = Math.pow(1 + monthlyRate, totalMonths);
      monthlyPaymentAed = Math.round(
        (loanAmountAed * (monthlyRate * factor)) / (factor - 1),
      );
    } else if (loanAmountAed > 0) {
      monthlyPaymentAed = Math.round(loanAmountAed / totalMonths);
    }

    const annualRentAed = Math.round(priceAed * (estimatedYieldPct / 100));
    const monthlyRentAed = Math.round(annualRentAed / 12);

    return {
      downPaymentAed,
      loanAmountAed,
      dldFeeAed,
      monthlyPaymentAed,
      annualRentAed,
      monthlyRentAed,
    };
  }, [priceAed, downPaymentPct, loanYears, interestRate, estimatedYieldPct]);

  return (
    <section className="rounded-2xl border border-espresso/10 bg-alabaster p-7 md:p-9">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-espresso/10 pb-6">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-bronze">
            <ArchCalculatorIcon className="h-4 w-4" />
            <span
              className={
                isArabic ? "tracking-normal text-sm" : "tracking-[0.2em] uppercase"
              }
            >
              {isArabic
                ? "حاسبة التمويل والعائد في دبي"
                : "DUBAI MORTGAGE & RETURN CALCULATOR"}
            </span>
          </div>
          <h3 className="font-editorial mt-2 text-3xl font-normal text-espresso">
            {isArabic
              ? "احسب التكلفة والعائد قبل قرارك"
              : "Estimate Your Monthly Payment & Rental Return"}
          </h3>
        </div>

        <span className="rounded-full bg-sand-soft px-3.5 py-1.5 text-xs font-medium text-umber">
          {isArabic
            ? `العائد التقديري: ~${estimatedYieldPct}% سنوياً`
            : `Est. Annual Return: ~${estimatedYieldPct}%`}
        </span>
      </div>

      {/* Sliders + Instant Results Grid */}
      <div className="mt-7 grid gap-8 lg:grid-cols-12 items-start">
        {/* Left: 3 Clear Interactive Sliders */}
        <div className="space-y-6 lg:col-span-6">
          {/* Down Payment */}
          <div>
            <div className="flex items-center justify-between text-sm">
              <label htmlFor="calc-down" className="font-medium text-espresso">
                {isArabic ? "الدفعة الأولى" : "Down Payment"}
              </label>
              <span className="font-semibold text-bronze tabular-nums">
                {downPaymentPct}% ·{" "}
                {formatPrice(calculations.downPaymentAed, locale)}
              </span>
            </div>
            <input
              id="calc-down"
              type="range"
              min={20}
              max={80}
              step={5}
              value={downPaymentPct}
              onChange={(e) => setDownPaymentPct(Number(e.target.value))}
              className="mt-3 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-sand accent-bronze"
            />
            <div className="mt-1.5 flex justify-between text-[11px] text-stone">
              <span>20%</span>
              <span>50%</span>
              <span>80%</span>
            </div>
          </div>

          {/* Loan Term */}
          <div>
            <div className="flex items-center justify-between text-sm">
              <label htmlFor="calc-years" className="font-medium text-espresso">
                {isArabic ? "مدة التمويل" : "Loan Duration"}
              </label>
              <span className="font-semibold text-bronze tabular-nums">
                {loanYears} {isArabic ? "سنة" : "Years"}
              </span>
            </div>
            <input
              id="calc-years"
              type="range"
              min={5}
              max={25}
              step={1}
              value={loanYears}
              onChange={(e) => setLoanYears(Number(e.target.value))}
              className="mt-3 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-sand accent-bronze"
            />
            <div className="mt-1.5 flex justify-between text-[11px] text-stone">
              <span>5 {isArabic ? "سنوات" : "yrs"}</span>
              <span>15 {isArabic ? "سنة" : "yrs"}</span>
              <span>25 {isArabic ? "سنة" : "yrs"}</span>
            </div>
          </div>

          {/* Interest Rate */}
          <div>
            <div className="flex items-center justify-between text-sm">
              <label htmlFor="calc-rate" className="font-medium text-espresso">
                {isArabic ? "نسبة الفائدة السنوية" : "Annual Interest Rate"}
              </label>
              <span className="font-semibold text-bronze tabular-nums">
                {interestRate.toFixed(2)}%
              </span>
            </div>
            <input
              id="calc-rate"
              type="range"
              min={3.0}
              max={7.5}
              step={0.1}
              value={interestRate}
              onChange={(e) => setInterestRate(Number(e.target.value))}
              className="mt-3 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-sand accent-bronze"
            />
            <div className="mt-1.5 flex justify-between text-[11px] text-stone">
              <span>3.0%</span>
              <span>5.0%</span>
              <span>7.5%</span>
            </div>
          </div>
        </div>

        {/* Right: Sculptural Espresso Financial Summary Card */}
        <div className="lg:col-span-6 rounded-2xl bg-espresso p-6 text-travertine">
          <p className="text-xs text-travertine/60">
            {isArabic ? "القسط الشهري التقديري" : "Estimated Monthly Payment"}
          </p>
          <p className="font-editorial mt-1.5 text-3xl sm:text-4xl text-sand tabular-nums">
            {formatPrice(calculations.monthlyPaymentAed, locale)}
            <span className="font-ui text-xs font-normal text-travertine/55 ms-2">
              / {isArabic ? "شهرياً" : "month"}
            </span>
          </p>

          <div className="mt-6 space-y-3.5 border-t border-travertine/12 pt-5 text-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="text-travertine/65">
                {isArabic
                  ? "رسوم دائرة الأراضي والأملاك (4% DLD)"
                  : "Dubai Land Dept. Fee (4% DLD)"}
              </span>
              <span className="font-semibold text-bronze-light tabular-nums">
                {formatPrice(calculations.dldFeeAed, locale)}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-travertine/65">
                {isArabic ? "مبلغ التمويل" : "Total Loan Amount"}
              </span>
              <span className="font-medium text-travertine tabular-nums">
                {formatPrice(calculations.loanAmountAed, locale)}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-travertine/10 pt-3.5">
              <span className="text-travertine/65">
                {isArabic
                  ? "الدخل الإيجاري السنوي المتوقع"
                  : "Est. Annual Rental Income"}
              </span>
              <span className="font-semibold text-sand tabular-nums">
                {formatPrice(calculations.annualRentAed, locale)}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2 text-xs text-travertine/55">
              <span>
                {isArabic ? "متوسط الإيجار الشهري" : "Est. Monthly Rent"}
              </span>
              <span className="tabular-nums">
                {formatPrice(calculations.monthlyRentAed, locale)}
              </span>
            </div>
          </div>

          <p className="mt-5 text-[11px] leading-relaxed text-travertine/40">
            {isArabic
              ? "* الأرقام تقديرية لأغراض التخطيط المالي، ويمكن لمستشارك في دبي ترتيب موافقة بنكية مبدئية خلال 48 ساعة."
              : "* Figures are estimates for planning. Your Dubai advisor can arrange mortgage pre-approval within 48 hours."}
          </p>
        </div>
      </div>
    </section>
  );
}
