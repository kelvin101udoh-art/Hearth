"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Shield,
  Wrench,
  Info,
  Pencil,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Loader2,
  TrendingUp,
  FileText,
  Calendar,
} from "lucide-react";
import { useHearthStore } from "@/lib/store";
import { COVER_DETAILS } from "@/lib/fixtures";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { EditEmployeesModal } from "@/components/quote/EditEmployeesModal";
import { CertificatePreviewModal } from "@/components/quote/CertificatePreviewModal";

export default function QuoteReviewPage() {
  const router = useRouter();

  const answers = useHearthStore((s) => s.answers);
  const quoteStatus = useHearthStore((s) => s.quoteStatus);
  const monthlyPrice = useHearthStore((s) => s.monthlyPrice);
  const previousPrice = useHearthStore((s) => s.previousPrice);
  const quotedEmployees = useHearthStore((s) => s.quotedEmployees);
  const isPriceStale = useHearthStore((s) => s.isPriceStale);
  const isAccepted = useHearthStore((s) => s.isAccepted);
  const quoteError = useHearthStore((s) => s.quoteError);

  const setAccepted = useHearthStore((s) => s.setAccepted);
  const recalculateQuote = useHearthStore((s) => s.recalculateQuote);

  const [mounted, setMounted] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [certOpen, setCertOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && quoteStatus === "idle" && monthlyPrice === null) {
      router.replace("/");
    }
  }, [mounted, quoteStatus, monthlyPrice, router]);

  if (!mounted || (quoteStatus === "idle" && monthlyPrice === null)) {
    return (
      <div className="max-w-5xl mx-auto py-12 text-center text-sm text-[#5C6963]">
        Loading your quote...
      </div>
    );
  }

  const isRecalculating = quoteStatus === "recalculating";
  const isRecalcFailed = quoteStatus === "recalc_failed" || isPriceStale;
  const currentPrice = monthlyPrice ?? 65;
  const annualTotal = currentPrice * 12;
  const priceDelta =
    previousPrice !== null && !isRecalcFailed ? currentPrice - previousPrice : null;

  const canProceedToCheckout =
    !isRecalculating && !isRecalcFailed && isAccepted && monthlyPrice !== null;

  const handleRetryRecalc = async () => {
    await recalculateQuote(answers.employees ?? 4);
  };

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div className="space-y-1.5">
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#FF5C00]">
          <FileText className="w-3.5 h-3.5" />
          <span>Your Tailored Quote</span>
        </div>
        <h1 className="text-3xl sm:text-[40px] font-extrabold tracking-[-0.03em] leading-[1.1] tracking-[-0.025em] text-[#1D1D1D]">
          Business insurance for {answers.businessName || "Willow Bakery"}
        </h1>
        <p className="text-sm text-[#5C6963]">
          Review your cover limits, check your saved answers, and accept your quote to proceed to checkout.
        </p>
      </div>

      {/* Recalculating Banner */}
      {isRecalculating && (
        <div
          role="status"
          className="p-5 rounded-2xl bg-white border border-[#1D1D1D]/20 shadow-sm flex items-center gap-4"
        >
          <Loader2 className="w-6 h-6 text-[#1D1D1D] animate-spin shrink-0" />
          <div>
            <p className="text-sm font-semibold text-[#1D1D1D]">
              Recalculating your monthly rate for {answers.employees} employees...
            </p>
            <p className="text-xs text-[#5C6963] mt-0.5">
              Keeping your Public Liability (£1M) and Business Equipment (£15k) cover unchanged.
            </p>
          </div>
        </div>
      )}

      {/* Recalculation Failure & Stale Price Lockout Banner */}
      {isRecalcFailed && (
        <div
          role="alert"
          className="p-5 rounded-2xl bg-rose-50 border border-rose-200 space-y-3"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-semibold text-rose-900">
                  Recalculation needed — previous £{currentPrice}/month price is out of date
                </p>
                <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full bg-rose-200 text-rose-900">
                  Out of date
                </span>
              </div>
              <p className="text-xs text-rose-700 leading-relaxed">
                {quoteError ||
                  `Your updated count of ${answers.employees} employees is saved, but we couldn't fetch the updated rate. Retry recalculation to unlock checkout.`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleRetryRecalc}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry recalculation ({answers.employees} employees)</span>
          </button>
        </div>
      )}

      {/* Price Updated Explanation Banner (+£17/mo) */}
      {priceDelta !== null && priceDelta > 0 && !isRecalculating && (
        <div className="p-5 rounded-2xl bg-[#1D1D1D]/[0.05] border border-[#1D1D1D]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-[#1D1D1D] text-white shrink-0">
              <TrendingUp className="w-4 h-4" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-semibold text-[#1D1D1D]">
                Quote updated to £{currentPrice}/month (+£{priceDelta}/month)
              </p>
              <p className="text-xs text-[#5C6963] leading-relaxed">
                Your monthly price changed from{" "}
                <span className="line-through text-[#5C6963] tabular-nums">
                  £{previousPrice}
                </span>{" "}
                to{" "}
                <span className="font-semibold text-[#16221D] tabular-nums">
                  £{currentPrice}
                </span>{" "}
                because your employee count was updated from 2 to {quotedEmployees}. All cover limits, excess, and exclusions remain unchanged.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Main Two-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Cover Details, Saved Answers & Acceptance */}
        <div className="lg:col-span-7 space-y-5">
          {/* 1. Cover Breakdown Card */}
          <section className="bg-white rounded-3xl border border-[#E6E1D6] p-6 space-y-5 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-[#1D1D1D]">
                What&apos;s covered
              </h2>
              <span className="text-xs font-medium text-[#5C6963]">
                Included in your cover
              </span>
            </div>

            <div className="divide-y divide-[#F1EDE4]">
              <div className="pb-4 flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <Shield className="w-5 h-5 text-[#1D1D1D] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-[#16221D]">
                      Public Liability
                    </p>
                    <p className="text-xs text-[#5C6963] mt-0.5">
                      Customer injury and third-party property damage on your premises.
                    </p>
                  </div>
                </div>
                <span className="text-sm font-semibold text-[#1D1D1D] shrink-0 tabular-nums">
                  {COVER_DETAILS.publicLiabilityLimit}
                </span>
              </div>

              <div className="py-4 flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <Wrench className="w-5 h-5 text-[#1D1D1D] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-[#16221D]">
                      Business Equipment
                    </p>
                    <p className="text-xs text-[#5C6963] mt-0.5">
                      Ovens, mixers, counters, and shop equipment kept on site.
                    </p>
                    <p className="text-xs font-medium text-[#16221D] mt-1">
                      Excess: {COVER_DETAILS.equipmentExcess}
                    </p>
                  </div>
                </div>
                <span className="text-sm font-semibold text-[#1D1D1D] shrink-0 tabular-nums">
                  {COVER_DETAILS.businessEquipmentLimit}
                </span>
              </div>
            </div>

            {/* Exclusion Note */}
            <div className="flex items-start gap-3 p-4 rounded-2xl bg-[#FFF3EC] border border-[#FF5C00]/25">
              <Info className="w-4 h-4 text-[#FF5C00] shrink-0 mt-0.5" />
              <div className="text-xs space-y-0.5">
                <p className="font-semibold text-[#16221D]">
                  Exclusion: {COVER_DETAILS.exclusion}
                </p>
                <p className="text-[#5C6963]">
                  This policy does not cover perishable stock or ingredients lost due to spoilage.
                </p>
              </div>
            </div>
          </section>

          {/* 2. Saved Business Answers Card (with Edit Employees trigger) */}
          <section className="bg-white rounded-3xl border border-[#E6E1D6] p-6 space-y-4 shadow-xs">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-[#1D1D1D]">
                  Your saved answers
                </h2>
                <p className="text-xs text-[#5C6963]">
                  Need to make a change? Update your team size anytime.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditOpen(true)}
                disabled={isRecalculating}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#1D1D1D]/25 bg-[#1D1D1D]/[0.04] hover:bg-[#1D1D1D]/[0.08] text-xs font-semibold text-[#1D1D1D] transition-colors shrink-0"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Edit employees</span>
              </button>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 pt-2 border-t border-[#F1EDE4] text-sm">
              <div>
                <dt className="text-xs text-[#5C6963]">Business</dt>
                <dd className="font-medium text-[#16221D] mt-0.5">
                  {answers.businessName}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#5C6963]">Employees</dt>
                <dd className="font-semibold text-[#1D1D1D] mt-0.5 tabular-nums flex items-center gap-2">
                  <span>{answers.employees ?? 2} employees</span>
                  {isRecalcFailed && (
                    <span className="text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded bg-amber-100 text-amber-900">
                      Pending rate
                    </span>
                  )}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#5C6963]">Address</dt>
                <dd className="font-medium text-[#16221D] mt-0.5">
                  {answers.businessAddress}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[#5C6963]">Annual turnover</dt>
                <dd className="font-medium text-[#16221D] mt-0.5 tabular-nums">
                  £{Number(answers.annualTurnover.replace(/[,£\s]/g, "") || 180000).toLocaleString("en-GB")}
                </dd>
              </div>
            </dl>
          </section>

          {/* 3. Policy Dates, Payment Schedule & Explicit Acceptance Gate */}
          <section className="bg-white rounded-3xl border border-[#E6E1D6] p-6 space-y-5 shadow-xs">
            <div className="flex items-center gap-2 text-base font-semibold text-[#1D1D1D]">
              <Calendar className="w-4 h-4 text-[#FF5C00]" />
              <h2>Policy dates &amp; payment schedule</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-[#FAF8F4] border border-[#E6E1D6] text-sm">
              <div>
                <span className="text-xs text-[#5C6963] block">Cover dates</span>
                <span className="font-medium text-[#16221D] mt-0.5 block">
                  {COVER_DETAILS.startDateLabel} to {COVER_DETAILS.endDateLabel}
                </span>
              </div>
              <div>
                <span className="text-xs text-[#5C6963] block">Payment schedule</span>
                <span className="font-medium text-[#16221D] mt-0.5 block tabular-nums">
                  12 equal monthly payments of £{currentPrice} (£{annualTotal} total)
                </span>
                <span className="text-xs text-[#5C6963] block mt-0.5">
                  First £{currentPrice} due at checkout · £0 additional fees
                </span>
              </div>
            </div>

            {/* Explicit Acceptance Checkbox */}
            <label
              className={`flex items-start gap-3.5 p-4 rounded-2xl border-2 transition-all cursor-pointer ${
                isRecalcFailed
                  ? "border-[#E6E1D6] bg-[#FAF8F4] opacity-60 cursor-not-allowed"
                  : isAccepted
                  ? "border-[#1D1D1D] bg-[#1D1D1D]/[0.03]"
                  : "border-[#E6E1D6] hover:border-[#CFC8BA] bg-white"
              }`}
            >
              <input
                type="checkbox"
                checked={isAccepted}
                disabled={isRecalcFailed || isRecalculating}
                onChange={(e) => setAccepted(e.target.checked)}
                className="mt-1 w-4 h-4 rounded accent-[#1D1D1D] cursor-pointer disabled:cursor-not-allowed"
              />
              <span className="text-sm text-[#16221D] leading-relaxed">
                I confirm my business details ({answers.employees ?? 2} employees) are accurate and I accept this{" "}
                <strong className="font-semibold tabular-nums">
                  £{currentPrice}/month
                </strong>{" "}
                quote, including the £250 equipment excess and stock-spoilage exclusion.
              </span>
            </label>
          </section>
        </div>

        {/* Right Column: Sticky Dark Mini-Certificate Card & Live Price Summary */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
          <div className="bg-white rounded-3xl border border-[#E6E1D6] p-5 shadow-sm space-y-5">
            {/* Dark Mini-Certificate Preview Card (ERGO NEXT inspired) */}
            <div className="rounded-2xl bg-[#1D1D1D] text-white p-5 relative overflow-hidden">
              <div className="flex items-center justify-between">
                <BrandLogo variant="light" />
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/15 text-[10px] font-semibold uppercase tracking-wider">
                  <CheckCircle2 className="w-3 h-3 text-[#FF5C00]" />
                  <span>Verified Quote</span>
                </span>
              </div>

              <div className="mt-6 space-y-0.5">
                <p className="text-lg font-semibold tracking-tight">
                  {answers.businessName || "Willow Bakery"}
                </p>
                <p className="text-xs text-white/75">
                  Bakery Business Insurance · {answers.employees ?? 2} employees
                </p>
              </div>

              <div className="mt-5 pt-3.5 border-t border-white/15 flex items-center justify-between text-xs">
                <span className="text-white/70">
                  {COVER_DETAILS.startDateLabel}
                </span>
                <button
                  type="button"
                  onClick={() => setCertOpen(true)}
                  className="font-semibold text-white underline underline-offset-4 hover:text-[#FFF3EC] transition-colors"
                >
                  Preview certificate
                </button>
              </div>
            </div>

            {/* Live Price Block */}
            <div className="space-y-3 px-1">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-sm font-medium text-[#5C6963]">
                  Monthly price
                </span>
                <div className="text-right">
                  {priceDelta !== null && priceDelta > 0 && !isRecalcFailed && (
                    <span className="text-sm text-[#8E9994] line-through mr-2 tabular-nums">
                      £{previousPrice}
                    </span>
                  )}
                  <span
                    className={`text-3xl font-semibold tracking-tight tabular-nums ${
                      isRecalcFailed
                        ? "text-[#8E9994] line-through"
                        : "text-[#1D1D1D]"
                    }`}
                  >
                    £{currentPrice}
                  </span>
                  <span className="text-sm text-[#5C6963]"> / mo</span>
                </div>
              </div>

              {isRecalcFailed ? (
                <p className="text-xs font-medium text-rose-600">
                  Out of date — retry recalculation above to get your current rate.
                </p>
              ) : (
                <div className="flex items-center justify-between text-xs text-[#5C6963] pt-2 border-t border-[#F1EDE4] tabular-nums">
                  <span>12 monthly payments · £0 fees</span>
                  <span className="font-medium text-[#16221D]">
                    £{annualTotal} / year
                  </span>
                </div>
              )}
            </div>

            {/* Primary Checkout CTA */}
            <div className="space-y-2">
              <button
                type="button"
                disabled={!canProceedToCheckout}
                onClick={() => router.push("/checkout")}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#FF5C00] hover:bg-[#E05000] disabled:bg-[#D5D0C5] disabled:text-[#6E7873] disabled:cursor-not-allowed text-white text-base font-bold shadow-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D1D1D] focus-visible:ring-offset-2"
              >
                <span>Continue to checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              {!isAccepted && !isRecalcFailed && (
                <p className="text-[11px] text-center text-[#5C6963]">
                  Tick the acceptance box on the left to continue to checkout.
                </p>
              )}
            </div>
          </div>
        </aside>
      </div>

      {/* Modals */}
      <EditEmployeesModal isOpen={editOpen} onClose={() => setEditOpen(false)} />
      <CertificatePreviewModal isOpen={certOpen} onClose={() => setCertOpen(false)} />
    </div>
  );
}