"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Pencil,
  CheckCircle2,
  Loader2,
  AlertTriangle,
  RefreshCw,
  Building2,
  ShieldCheck,
  SlidersHorizontal,
  Lock,
  Info,
} from "lucide-react";
import { useHearthStore } from "@/lib/store";
import { COVER_DETAILS } from "@/lib/fixtures";

function formatLongUkDate(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
  if (!match) return COVER_DETAILS.startDateLabel;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  if (Number.isNaN(date.getTime())) return COVER_DETAILS.startDateLabel;
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function formatGbp(raw: string | undefined): string {
  const numeric = Number((raw || "").replace(/[,£\s]/g, "") || 0);
  return `£${numeric.toLocaleString("en-GB")}`;
}

export function Step5Summary() {
  const router = useRouter();
  const answers = useHearthStore((s) => s.answers);
  const quoteStatus = useHearthStore((s) => s.quoteStatus);
  const quoteError = useHearthStore((s) => s.quoteError);
  const setCurrentStep = useHearthStore((s) => s.setCurrentStep);
  const generateInitialQuote = useHearthStore((s) => s.generateInitialQuote);

  const isGenerating = quoteStatus === "generating";
  const isFailed = quoteStatus === "generation_failed";
  const [loadingStage, setLoadingStage] = useState(0);

  useEffect(() => {
    if (!isGenerating) {
      setLoadingStage(0);
      return;
    }
    setLoadingStage(0);
    const t1 = window.setTimeout(() => setLoadingStage(1), 650);
    const t2 = window.setTimeout(() => setLoadingStage(2), 1350);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [isGenerating]);

  const handleSubmit = async () => {
    const ok = await generateInitialQuote();
    if (ok) {
      router.push("/quote");
    }
  };

  const formattedEquipment = formatGbp(answers.equipmentCoverAmount || "15000");
  const formattedTurnover = formatGbp(answers.annualTurnover);
  const formattedStartDate = formatLongUkDate(answers.coverStartDate);

  const plLimitNumeric = Number(answers.publicLiabilityLimit || "1000000");
  const formattedPlLimit = `Up to £${plLimitNumeric.toLocaleString("en-GB")}`;
  const shortPlLimit = `£${plLimitNumeric / 1000000}M Public Liability`;

  const coverSummaryText = [
    answers.coverPublicLiability ? shortPlLimit : null,
    answers.coverBusinessEquipment ? `${formattedEquipment} Equipment` : null,
  ]
    .filter(Boolean)
    .join(" & ");

  if (isGenerating) {
    return (
      <div className="py-12 px-6 rounded-2xl bg-white border border-[#E6E1D6] shadow-xs text-center space-y-6">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#FFF3EC] text-[#FF5C00]">
          <Loader2 className="w-7 h-7 animate-spin" />
        </div>
        <div className="space-y-1.5">
          <h2 className="text-2xl font-extrabold tracking-[-0.02em] text-[#1D1D1D]">
            Building your quote for {answers.businessName || "your business"}...
          </h2>
          <p className="text-sm sm:text-base text-[#5C6963]">
            Checking your business profile and selected cover limits.
          </p>
        </div>

                <div className="max-w-sm mx-auto space-y-4 pt-2 border-t border-[#F1EDE4]">
          <div className="w-full h-1.5 rounded-full bg-[#EFECE4] overflow-hidden">
            <div
              className="h-full bg-[#FF5C00] rounded-full transition-all duration-500 ease-out"
              style={{ width: loadingStage === 0 ? "32%" : loadingStage === 1 ? "68%" : "94%" }}
            />
          </div>
          <div className="text-left space-y-3">
            {[
              "Verifying business activity & premises",
              `Applying ${coverSummaryText || "selected cover limits"}`,
              "Calculating monthly rate",
            ].map((label, idx) => {
              const isDone = idx < loadingStage;
              const isActive = idx === loadingStage;
              return (
                <div
                  key={label}
                  className={`flex items-center gap-3 text-sm font-medium transition-colors duration-300 ${
                    isDone || isActive ? "text-[#1D1D1D]" : "text-[#A0A8A3]"
                  }`}
                >
                  {isDone ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  ) : isActive ? (
                    <Loader2 className="w-4 h-4 text-[#FF5C00] animate-spin shrink-0" />
                  ) : (
                    <span className="w-4 h-4 rounded-full border-[1.5px] border-[#D8D3C8] shrink-0" />
                  )}
                  <span>{label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with wide hanging back arrow */}
      <div className="relative space-y-2">
        <button
          type="button"
          onClick={() => setCurrentStep(4)}
          aria-label="Back to questionnaire"
          className="mb-2 md:mb-0 md:absolute md:-left-16 md:top-1 inline-flex items-center justify-center w-12 h-11 rounded-full text-[#1D1D1D] hover:bg-black/5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D1D1D]"
        >
          <svg
            width="34"
            height="24"
            viewBox="0 0 34 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path
              d="M32 12H3M3 12L11.5 3.5M3 12L11.5 20.5"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
        <h1 className="text-3xl sm:text-[40px] font-extrabold tracking-[-0.03em] text-[#1D1D1D] leading-[1.1]">
          Review your application.
        </h1>
        <p className="text-base sm:text-lg font-medium text-[#5C6963]">
          Confirm your details below before we calculate your monthly rate.
        </p>
      </div>

      {/* Generation Failure Recovery Banner */}
      {isFailed && quoteError && (
        <div
          role="alert"
          className="p-4 sm:p-5 rounded-2xl bg-rose-50 border border-rose-200 space-y-3"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="text-sm font-bold text-rose-900">
                Quote generation failed
              </p>
              <p className="text-xs sm:text-sm text-rose-700 leading-relaxed">
                {quoteError}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleSubmit}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry quote generation</span>
          </button>
        </div>
      )}

      {/* Enterprise Summary Cards */}
      <div className="space-y-4">
        {/* Section 1: Business & Contact */}
        <section className="rounded-2xl border border-[#E2DDD2] bg-white shadow-2xs overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 bg-[#FAF9F6] border-b border-[#ECE8DF]">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg bg-[#1D1D1D] text-white flex items-center justify-center shrink-0">
                <Building2 className="w-4 h-4" />
              </span>
              <h2 className="text-sm font-bold tracking-[-0.01em] text-[#1D1D1D]">
                Business &amp; Contact Details
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setCurrentStep(2)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#D8D3C8] bg-white hover:border-[#1D1D1D] text-xs font-semibold text-[#1D1D1D] transition-colors"
            >
              <Pencil className="w-3 h-3" />
              <span>Edit</span>
            </button>
          </div>
          <dl className="divide-y divide-[#F2EFE8] text-sm">
            <div className="px-5 py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-1">
              <dt className="text-[#5C6963] font-medium">Business name</dt>
              <dd className="sm:col-span-2 font-semibold text-[#1D1D1D]">
                {answers.businessName}
              </dd>
            </div>
            <div className="px-5 py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-1">
              <dt className="text-[#5C6963] font-medium">Activity</dt>
              <dd className="sm:col-span-2 font-semibold text-[#1D1D1D]">
                {answers.businessActivity}
              </dd>
            </div>
            <div className="px-5 py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-1">
              <dt className="text-[#5C6963] font-medium">Premises</dt>
              <dd className="sm:col-span-2 font-semibold text-[#1D1D1D]">
                {answers.premises}
              </dd>
            </div>
            <div className="px-5 py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-1">
              <dt className="text-[#5C6963] font-medium">Address</dt>
              <dd className="sm:col-span-2 font-semibold text-[#1D1D1D]">
                {answers.businessAddress}
              </dd>
            </div>
            <div className="px-5 py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-1">
              <dt className="text-[#5C6963] font-medium">Primary contact</dt>
              <dd className="sm:col-span-2 space-y-0.5">
                <div className="font-semibold text-[#1D1D1D]">
                  {answers.contactName}
                </div>
                <div className="text-xs font-medium text-[#5C6963]">
                  {answers.contactEmail}
                </div>
              </dd>
            </div>
          </dl>
        </section>

        {/* Section 2: Cover Selection */}
        <section className="rounded-2xl border border-[#E2DDD2] bg-white shadow-2xs overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 bg-[#FAF9F6] border-b border-[#ECE8DF]">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg bg-[#FFF3EC] text-[#FF5C00] flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </span>
              <h2 className="text-sm font-bold tracking-[-0.01em] text-[#1D1D1D]">
                Cover Schedule
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setCurrentStep(3)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#D8D3C8] bg-white hover:border-[#1D1D1D] text-xs font-semibold text-[#1D1D1D] transition-colors"
            >
              <Pencil className="w-3 h-3" />
              <span>Edit</span>
            </button>
          </div>
          <dl className="divide-y divide-[#F2EFE8] text-sm">
            <div className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
              <dt className="text-[#5C6963] font-medium">Public liability</dt>
              <dd className="flex items-center gap-2.5">
                {answers.coverPublicLiability ? (
                  <>
                    <span className="font-bold text-[#1D1D1D] tabular-nums">
                      {formattedPlLimit}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-bold text-emerald-800">
                      Included
                    </span>
                  </>
                ) : (
                  <span className="px-2.5 py-0.5 rounded-full bg-[#F3F1EC] text-[11px] font-semibold text-[#5C6963]">
                    Not included
                  </span>
                )}
              </dd>
            </div>
            <div className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-2">
              <dt className="text-[#5C6963] font-medium">Business equipment</dt>
              <dd className="flex items-center gap-2.5">
                {answers.coverBusinessEquipment ? (
                  <>
                    <span className="font-bold text-[#1D1D1D] tabular-nums">
                      {formattedEquipment}
                      <span className="font-normal text-[#5C6963]">
                        {" "}
                        ({COVER_DETAILS.equipmentExcess})
                      </span>
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-bold text-emerald-800">
                      Included
                    </span>
                  </>
                ) : (
                  <span className="px-2.5 py-0.5 rounded-full bg-[#F3F1EC] text-[11px] font-semibold text-[#5C6963]">
                    Not included
                  </span>
                )}
              </dd>
            </div>
            <div className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-2 bg-[#FFF9F5]">
              <dt className="inline-flex items-center gap-1.5 text-[#5C6963] font-medium">
                <Info className="w-3.5 h-3.5 text-[#FF5C00]" />
                <span>Policy exclusion</span>
              </dt>
              <dd className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#FFF0E6] border border-[#FFD6BC] text-xs font-semibold text-[#C94700]">
                {COVER_DETAILS.exclusion} excluded
              </dd>
            </div>
          </dl>
        </section>

        {/* Section 3: Operations & Team (Compact 2-column metric grid) */}
        <section className="rounded-2xl border border-[#E2DDD2] bg-white shadow-2xs overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 bg-[#FAF9F6] border-b border-[#ECE8DF]">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg bg-[#F3F1EC] text-[#1D1D1D] flex items-center justify-center shrink-0">
                <SlidersHorizontal className="w-4 h-4" />
              </span>
              <h2 className="text-sm font-bold tracking-[-0.01em] text-[#1D1D1D]">
                Underwriting Profile
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setCurrentStep(4)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#D8D3C8] bg-white hover:border-[#1D1D1D] text-xs font-semibold text-[#1D1D1D] transition-colors"
            >
              <Pencil className="w-3 h-3" />
              <span>Edit</span>
            </button>
          </div>
          <dl className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:gap-px bg-[#F2EFE8]">
            <div className="px-5 py-3.5 bg-white space-y-0.5">
              <dt className="text-xs font-medium text-[#5C6963]">Trading since</dt>
              <dd className="text-sm font-bold text-[#1D1D1D] tabular-nums">
                {answers.tradingSince}
              </dd>
            </div>
            <div className="px-5 py-3.5 bg-white space-y-0.5">
              <dt className="text-xs font-medium text-[#5C6963]">Annual turnover</dt>
              <dd className="text-sm font-bold text-[#1D1D1D] tabular-nums">
                {formattedTurnover}
              </dd>
            </div>
            <div className="px-5 py-3.5 bg-white space-y-0.5">
              <dt className="text-xs font-medium text-[#5C6963]">Employees</dt>
              <dd className="text-sm font-bold text-[#1D1D1D] tabular-nums">
                {answers.employees ?? answers.employeesInput}
              </dd>
            </div>
            <div className="px-5 py-3.5 bg-white space-y-0.5">
              <dt className="text-xs font-medium text-[#5C6963]">Previous claims (3 yrs)</dt>
              <dd className="text-sm font-bold text-[#1D1D1D]">
                {answers.previousClaims}
              </dd>
            </div>
            <div className="px-5 py-3.5 bg-white space-y-0.5 sm:col-span-2">
              <dt className="text-xs font-medium text-[#5C6963]">Cover start date</dt>
              <dd className="text-sm font-bold text-[#1D1D1D]">
                {formattedStartDate}
              </dd>
            </div>
          </dl>
        </section>
      </div>

      {/* Trust strip + Footer CTA */}
      <div className="pt-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <p className="inline-flex items-center gap-2 text-xs font-medium text-[#5C6963]">
          <Lock className="w-3.5 h-3.5 text-[#1D1D1D] shrink-0" />
          <span>No obligation to buy. Generating your quote won&apos;t affect your credit score.</span>
        </p>

        <button
          type="button"
          onClick={handleSubmit}
          disabled={isGenerating}
          className="w-full sm:w-auto shrink-0 min-w-[220px] px-10 py-3.5 rounded-full bg-[#FF5C00] hover:bg-[#E05000] disabled:opacity-60 text-white text-base font-bold shadow-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5C00] focus-visible:ring-offset-2"
        >
          Generate my quote
        </button>
      </div>
    </div>
  );
}