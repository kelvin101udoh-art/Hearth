"use client";

import React, { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Shield,
  Wrench,
  Check,
  Info,
  AlertCircle,
} from "lucide-react";
import { useHearthStore } from "@/lib/store";
import { step3Schema } from "@/lib/schema";
import { COVER_DETAILS } from "@/lib/fixtures";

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
    });

    if (!result.success) {
      setError(
        result.error.issues[0]?.message ??
          "Select both covers to continue."
      );
      return;
    }

    setError(null);
    setCurrentStep(4);
  };

  return (
    <form onSubmit={handleContinue} noValidate className="space-y-6">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#FF5C00]">
          <Shield className="w-3.5 h-3.5" />
          <span>Step 3 of 5 · Choose Your Cover</span>
        </div>
        <h1 className="text-3xl sm:text-[40px] font-extrabold tracking-[-0.03em] leading-[1.1] tracking-[-0.025em] text-[#1D1D1D]">
          Core protection for {answers.businessName || "your bakery"}
        </h1>
        <p className="text-sm text-[#5C6963]">
          Plain-English cover designed for a retail bakery. Select both covers below to include them in your quote.
        </p>
      </div>

      <div className="space-y-4">
        {/* Public Liability Card */}
        <button
          type="button"
          onClick={() => {
            updateAnswers({ coverPublicLiability: !answers.coverPublicLiability });
            setError(null);
          }}
          aria-pressed={answers.coverPublicLiability}
          className={`w-full text-left p-5 rounded-2xl border-2 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D1D1D] focus-visible:ring-offset-2 ${
            answers.coverPublicLiability
              ? "border-[#1D1D1D] bg-white shadow-sm"
              : "border-[#E6E1D6] bg-white/70 hover:border-[#CFC8BA]"
          }`}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div
                className={`p-2.5 rounded-xl shrink-0 ${
                  answers.coverPublicLiability
                    ? "bg-[#1D1D1D] text-white"
                    : "bg-[#FAF8F4] text-[#5C6963]"
                }`}
              >
                <Shield className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-semibold text-[#16221D]">
                    Public Liability
                  </h2>
                  <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-[#1D1D1D]/10 text-[#1D1D1D]">
                    {COVER_DETAILS.publicLiabilityLimit}
                  </span>
                </div>
                <p className="text-sm text-[#5C6963] leading-relaxed">
                  Protects you if a customer is injured in your shop, or if their property is damaged because of your business activities.
                </p>
              </div>
            </div>

            <div
              className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5 border transition-colors ${
                answers.coverPublicLiability
                  ? "bg-[#1D1D1D] border-[#1D1D1D] text-white"
                  : "border-[#CFC8BA] bg-white"
              }`}
            >
              {answers.coverPublicLiability && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
            </div>
          </div>
        </button>

        {/* Business Equipment Card */}
        <button
          type="button"
          onClick={() => {
            updateAnswers({ coverBusinessEquipment: !answers.coverBusinessEquipment });
            setError(null);
          }}
          aria-pressed={answers.coverBusinessEquipment}
          className={`w-full text-left p-5 rounded-2xl border-2 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D1D1D] focus-visible:ring-offset-2 ${
            answers.coverBusinessEquipment
              ? "border-[#1D1D1D] bg-white shadow-sm"
              : "border-[#E6E1D6] bg-white/70 hover:border-[#CFC8BA]"
          }`}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div
                className={`p-2.5 rounded-xl shrink-0 ${
                  answers.coverBusinessEquipment
                    ? "bg-[#1D1D1D] text-white"
                    : "bg-[#FAF8F4] text-[#5C6963]"
                }`}
              >
                <Wrench className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base font-semibold text-[#16221D]">
                    Business Equipment
                  </h2>
                  <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-[#1D1D1D]/10 text-[#1D1D1D]">
                    {COVER_DETAILS.businessEquipmentLimit} cover
                  </span>
                </div>
                <p className="text-sm text-[#5C6963] leading-relaxed">
                  Covers ovens, mixers, display counters, and POS hardware kept on site against accidental damage, fire, or theft.
                </p>
                <p className="text-xs font-medium text-[#16221D] pt-1">
                  Excess: {COVER_DETAILS.equipmentExcess}
                </p>
              </div>
            </div>

            <div
              className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5 border transition-colors ${
                answers.coverBusinessEquipment
                  ? "bg-[#1D1D1D] border-[#1D1D1D] text-white"
                  : "border-[#CFC8BA] bg-white"
              }`}
            >
              {answers.coverBusinessEquipment && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
            </div>
          </div>
        </button>

        {/* Transparent Exclusion Callout */}
        <div className="flex items-start gap-3 p-4 rounded-xl bg-[#FFF3EC] border border-[#FF5C00]/25 text-sm">
          <Info className="w-4 h-4 text-[#FF5C00] shrink-0 mt-0.5" />
          <div className="space-y-0.5">
            <p className="font-semibold text-[#16221D]">
              Important exclusion: {COVER_DETAILS.exclusion} is not covered
            </p>
            <p className="text-xs text-[#5C6963] leading-relaxed">
              Perishable ingredients, bread, cakes, and pastries spoiled due to fridge failure or power cuts are excluded from this policy.
            </p>
          </div>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <div className="pt-2 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => setCurrentStep(2)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#D9D3C7] bg-white hover:bg-[#FAF8F4] text-base font-semibold text-[#1D1D1D] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        <button
          type="submit"
          className="inline-flex items-center gap-2 min-w-[200px] px-10 py-3.5 rounded-full bg-[#FF5C00] hover:bg-[#E05000] text-white text-base font-bold shadow-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D1D1D] focus-visible:ring-offset-2"
        >
          <span>Continue</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </form>
  );
}