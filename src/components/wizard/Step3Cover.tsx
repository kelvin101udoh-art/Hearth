"use client";

import React, { useState } from "react";
import { Shield, Wrench, Check, Info, AlertCircle } from "lucide-react";
import { useHearthStore } from "@/lib/store";
import { step3Schema } from "@/lib/schema";

export function Step3Cover() {
  const answers = useHearthStore((s) => s.answers);
  const updateAnswers = useHearthStore((s) => s.updateAnswers);
  const setCurrentStep = useHearthStore((s) => s.setCurrentStep);

  const [error, setError] = useState<string | null>(null);

  const handleContinue = (e: React.FormEvent) => {
    e.preventDefault();
    const result = step3Schema.safeParse({
      coverPublicLiability: answers.coverPublicLiability,
      coverBusinessEquipment: answers.coverBusinessEquipment,
      equipmentCoverAmount: answers.equipmentCoverAmount,
    });

    if (!result.success) {
      setError(
        result.error.issues[0]?.message ??
          "Please select both Public Liability and Business Equipment cover to continue."
      );
      return;
    }

    setError(null);
    setCurrentStep(4);
  };

  const businessLabel = answers.businessName.trim() || "your business";

  return (
    <form onSubmit={handleContinue} noValidate className="space-y-6">
      {/* Header with wide hanging back arrow */}
      <div className="relative space-y-2">
        <button
          type="button"
          onClick={() => {
            if (typeof window !== "undefined") {
              window.sessionStorage.setItem("corgi_step2_substep", "contact");
            }
            setCurrentStep(2);
          }}
          aria-label="Back to business details"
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
          Core protection for {businessLabel}
        </h1>
        <p className="text-base sm:text-lg font-medium text-[#5C6963]">
          Recommended cover for your business. Confirm the protections below to include them in your quote.
        </p>
      </div>

      {/* Cover selection cards */}
      <div className="space-y-4">
        {/* Public Liability */}
        <button
          type="button"
          onClick={() => {
            updateAnswers({
              coverPublicLiability: !answers.coverPublicLiability,
            });
            if (error) setError(null);
          }}
          aria-pressed={answers.coverPublicLiability}
          className={`w-full text-left p-5 sm:p-6 rounded-2xl border-[1.5px] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D1D1D] focus-visible:ring-offset-2 ${
            answers.coverPublicLiability
              ? "bg-white border-[#1D1D1D] ring-1 ring-[#1D1D1D] shadow-sm"
              : "bg-white border-[#CFCBC2] hover:border-[#1D1D1D]/60"
          }`}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <div
                className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                  answers.coverPublicLiability
                    ? "bg-[#1D1D1D] text-white"
                    : "bg-[#FFF3EC] text-[#FF5C00]"
                }`}
              >
                <Shield className="w-6 h-6 stroke-[1.9]" />
              </div>
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-lg font-bold text-[#1D1D1D]">
                    Public Liability
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#F3F1EC] text-xs font-bold text-[#1D1D1D]">
                    Up to £1,000,000
                  </span>
                </div>
                <p className="text-sm sm:text-[15px] text-[#5C6963] leading-relaxed">
                  Protects you if a customer is injured on your premises, or if their property is damaged because of your business activities.
                </p>
              </div>
            </div>

            <span
              className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-1 transition-colors ${
                answers.coverPublicLiability
                  ? "bg-[#1D1D1D] text-white"
                  : "border-[1.5px] border-[#CFCBC2] bg-white"
              }`}
              aria-hidden="true"
            >
              {answers.coverPublicLiability && (
                <Check className="w-3.5 h-3.5 stroke-[3]" />
              )}
            </span>
          </div>
        </button>

        {/* Business Equipment */}
        <button
          type="button"
          onClick={() => {
            updateAnswers({
              coverBusinessEquipment: !answers.coverBusinessEquipment,
            });
            if (error) setError(null);
          }}
          aria-pressed={answers.coverBusinessEquipment}
          className={`w-full text-left p-5 sm:p-6 rounded-2xl border-[1.5px] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D1D1D] focus-visible:ring-offset-2 ${
            answers.coverBusinessEquipment
              ? "bg-white border-[#1D1D1D] ring-1 ring-[#1D1D1D] shadow-sm"
              : "bg-white border-[#CFCBC2] hover:border-[#1D1D1D]/60"
          }`}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <div
                className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                  answers.coverBusinessEquipment
                    ? "bg-[#1D1D1D] text-white"
                    : "bg-[#FFF3EC] text-[#FF5C00]"
                }`}
              >
                <Wrench className="w-6 h-6 stroke-[1.9]" />
              </div>
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-lg font-bold text-[#1D1D1D]">
                    Business Equipment
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#F3F1EC] text-xs font-bold text-[#1D1D1D]">
                    £15,000 cover
                  </span>
                </div>
                <p className="text-sm sm:text-[15px] text-[#5C6963] leading-relaxed">
                  Covers equipment kept on site—such as ovens, mixers, display counters, and POS hardware—against accidental damage, fire, or theft.
                </p>
                <p className="text-xs sm:text-sm font-semibold text-[#1D1D1D] pt-0.5">
                  Excess: £250 per equipment claim
                </p>
              </div>
            </div>

            <span
              className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-1 transition-colors ${
                answers.coverBusinessEquipment
                  ? "bg-[#1D1D1D] text-white"
                  : "border-[1.5px] border-[#CFCBC2] bg-white"
              }`}
              aria-hidden="true"
            >
              {answers.coverBusinessEquipment && (
                <Check className="w-3.5 h-3.5 stroke-[3]" />
              )}
            </span>
          </div>
        </button>
      </div>

      {/* Plain-language Stock Spoilage Exclusion Callout */}
      <div className="flex items-start gap-3 px-4 py-3.5 rounded-xl bg-[#FFF6F0] border border-[#FFD6BC]">
        <Info className="w-5 h-5 text-[#FF5C00] shrink-0 mt-0.5" />
        <div className="space-y-0.5">
          <p className="text-sm font-bold text-[#1D1D1D]">
            Important exclusion: Stock spoilage is not covered
          </p>
          <p className="text-xs sm:text-sm text-[#5C6963] leading-relaxed">
            Perishable ingredients and stock spoiled due to fridge failure or power cuts are excluded from this policy.
          </p>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 px-4 py-3.5 rounded-xl bg-rose-50 border border-rose-200 text-sm font-medium text-rose-700"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Footer CTA */}
      <div className="pt-2 flex items-center justify-end">
        <button
          type="submit"
          className="w-full sm:w-auto min-w-[200px] px-10 py-3.5 rounded-full bg-[#FF5C00] hover:bg-[#E05000] text-white text-base font-bold shadow-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5C00] focus-visible:ring-offset-2"
        >
          Continue
        </button>
      </div>
    </form>
  );
}