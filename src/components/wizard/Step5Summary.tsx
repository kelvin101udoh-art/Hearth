"use client";

import React from "react";
import { useRouter } from "next/navigation";
import {
  Pencil,
  CheckCircle2,
  Loader2,
  AlertTriangle,
  RefreshCw,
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
      <div className="py-10 text-center space-y-6">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#1D1D1D]/10 text-[#1D1D1D]">
          <Loader2 className="w-7 h-7 animate-spin" />
        </div>
        <div className="space-y-1.5">
          <h2 className="text-xl font-semibold text-[#1D1D1D]">
            Building your quote for {answers.businessName || "your business"}...
          </h2>
          <p className="text-sm text-[#5C6963]">
            Checking your business profile and selected cover limits.
          </p>
        </div>

        <div className="max-w-xs mx-auto text-left space-y-2.5 pt-2">
          {[
            "Verifying business activity & premises",
            `Applying ${coverSummaryText || "selected cover limits"}`,
            "Calculating monthly rate",
          ].map((label, idx) => (
            <div
              key={label}
              className="flex items-center gap-2.5 text-sm text-[#16221D]"
            >
              {idx < 2 ? (
                <CheckCircle2 className="w-4 h-4 text-[#1D1D1D] shrink-0" />
              ) : (
                <Loader2 className="w-4 h-4 text-[#FF5C00] animate-spin shrink-0" />
              )}
              <span>{label}</span>
            </div>
          ))}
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
          Check your details below before we generate your monthly quote.
        </p>
      </div>

      {/* Generation Failure Recovery Banner */}
      {isFailed && quoteError && (
        <div
          role="alert"
          className="p-4 rounded-xl bg-rose-50 border border-rose-200 space-y-3"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="text-sm font-semibold text-rose-900">
                Quote generation failed
              </p>
              <p className="text-xs text-rose-700 leading-relaxed">
                {quoteError}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleSubmit}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry quote generation</span>
          </button>
        </div>
      )}

      {/* Summary Sections */}
      <div className="space-y-4">
        {/* Section 1: Business & Contact */}
        <section className="rounded-2xl border border-[#E6E1D6] bg-white overflow-hidden">
          <div className="flex items-center justify-between px-5 py-3.5 bg-[#FAF8F4] border-b border-[#E6E1D6]">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#1D1D1D]">
              Business &amp; Contact Details
            </h2>
            <button
              type="button"
              onClick={() => setCurrentStep(2)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D1D1D] hover:underline"
            >
              <Pencil className="w-3 h-3" />
              <span>Edit</span>
            </button>
          </div>
          <dl className="divide-y divide-[#F1EDE4] text-sm">
            <div className="px-5 py-3 grid grid-cols-1 sm:grid-cols-3 gap-1">
              <dt className="text-[#5C6963]">Business name</dt>
              <dd className="sm:col-span-2 font-medium text-[#16221D]">
                {answers.businessName}
              </dd>
            </div>
            <div className="px-5 py-3 grid grid-cols-1 sm:grid-cols-3 gap-1">
              <dt className="text-[#5C6963]">Activity</dt>
              <dd className="sm:col-span-2 font-medium text-[#16221D]">
                {answers.businessActivity}
              </dd>
            </div>
            <div className="px-5 py-3 grid grid-cols-1 sm:grid-cols-3 gap-1">
              <dt className="text-[#5C6963]">Premises</dt>
              <dd className="sm:col-span-2 font-medium text-[#16221D]">
                {answers.premises}
              </dd>
            </div>
            <div className="px-5 py-3 grid grid-cols-1 sm:grid-cols-3 gap-1">
              <dt className="text-[#5C6963]">Address</dt>
              <dd className="sm:col-span-2 font-medium text-[#16221D]">
                {answers.businessAddress}
              </dd>
            </div>
            <div className="px-5 py-3 grid grid-cols-1 sm:grid-cols-3 gap-1">
              <dt className="text-[#5C6963]">Contact</dt>
              <dd className="sm:col-span-2 font-medium text-[#16221D]">
                {answers.contactName} ({answers.contactEmail})
              </dd>
            </div>
          </dl>
        </section>

        {/* Section 2: Selected Cover */}
        <section className="rounded-2xl border border-[#E6E1D6] bg-white overflow-hidden">
          <div className="flex items-center justify-between px-5 py-3.5 bg-[#FAF8F4] border-b border-[#E6E1D6]">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#1D1D1D]">
              Cover Selection
            </h2>
            <button
              type="button"
              onClick={() => setCurrentStep(3)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D1D1D] hover:underline"
            >
              <Pencil className="w-3 h-3" />
              <span>Edit</span>
            </button>
          </div>
          <dl className="divide-y divide-[#F1EDE4] text-sm">
            <div className="px-5 py-3 grid grid-cols-1 sm:grid-cols-3 gap-1">
              <dt className="text-[#5C6963]">Public liability</dt>
              <dd className="sm:col-span-2 font-medium text-[#16221D]">
                {answers.coverPublicLiability
                  ? formattedPlLimit
                  : "Not included"}
              </dd>
            </div>
            <div className="px-5 py-3 grid grid-cols-1 sm:grid-cols-3 gap-1">
              <dt className="text-[#5C6963]">Business equipment</dt>
              <dd className="sm:col-span-2 font-medium text-[#16221D] tabular-nums">
                {answers.coverBusinessEquipment
                  ? `${formattedEquipment} (${COVER_DETAILS.equipmentExcess})`
                  : "Not included"}
              </dd>
            </div>
            <div className="px-5 py-3 grid grid-cols-1 sm:grid-cols-3 gap-1">
              <dt className="text-[#5C6963]">Exclusion</dt>
              <dd className="sm:col-span-2 font-medium text-[#FF5C00]">
                {COVER_DETAILS.exclusion} excluded
              </dd>
            </div>
          </dl>
        </section>

        {/* Section 3: Operations & Team */}
        <section className="rounded-2xl border border-[#E6E1D6] bg-white overflow-hidden">
          <div className="flex items-center justify-between px-5 py-3.5 bg-[#FAF8F4] border-b border-[#E6E1D6]">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[#1D1D1D]">
              Operations &amp; Team
            </h2>
            <button
              type="button"
              onClick={() => setCurrentStep(4)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#1D1D1D] hover:underline"
            >
              <Pencil className="w-3 h-3" />
              <span>Edit</span>
            </button>
          </div>
          <dl className="divide-y divide-[#F1EDE4] text-sm">
            <div className="px-5 py-3 grid grid-cols-1 sm:grid-cols-3 gap-1">
              <dt className="text-[#5C6963]">Trading since</dt>
              <dd className="sm:col-span-2 font-medium text-[#16221D] tabular-nums">
                {answers.tradingSince}
              </dd>
            </div>
            <div className="px-5 py-3 grid grid-cols-1 sm:grid-cols-3 gap-1">
              <dt className="text-[#5C6963]">Annual turnover</dt>
              <dd className="sm:col-span-2 font-medium text-[#16221D] tabular-nums">
                {formattedTurnover}
              </dd>
            </div>
            <div className="px-5 py-3 grid grid-cols-1 sm:grid-cols-3 gap-1">
              <dt className="text-[#5C6963]">Employees</dt>
              <dd className="sm:col-span-2 font-medium text-[#16221D] tabular-nums">
                {answers.employees ?? answers.employeesInput}
              </dd>
            </div>
            <div className="px-5 py-3 grid grid-cols-1 sm:grid-cols-3 gap-1">
              <dt className="text-[#5C6963]">Previous claims</dt>
              <dd className="sm:col-span-2 font-medium text-[#16221D]">
                {answers.previousClaims}
              </dd>
            </div>
            <div className="px-5 py-3 grid grid-cols-1 sm:grid-cols-3 gap-1">
              <dt className="text-[#5C6963]">Cover start date</dt>
              <dd className="sm:col-span-2 font-medium text-[#16221D]">
                {formattedStartDate}
              </dd>
            </div>
          </dl>
        </section>
      </div>

      {/* Footer CTA */}
      <div className="pt-2 flex items-center justify-end">
        <button
          type="button"
          onClick={handleSubmit}
          disabled={isGenerating}
          className="w-full sm:w-auto min-w-[220px] px-10 py-3.5 rounded-full bg-[#FF5C00] hover:bg-[#E05000] disabled:opacity-60 text-white text-base font-bold shadow-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5C00] focus-visible:ring-offset-2"
        >
          Generate my quote
        </button>
      </div>
    </div>
  );
}