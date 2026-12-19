"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Shield,
  ShieldCheck,
  Wrench,
  Info,
  Pencil,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Loader2,
  TrendingUp,
  TrendingDown,
  Calendar,
  Building2,
  Lock,
} from "lucide-react";
import { useHearthStore } from "@/lib/store";
import { COVER_DETAILS } from "@/lib/fixtures";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { EditEmployeesModal } from "@/components/quote/EditEmployeesModal";
import { CertificatePreviewModal } from "@/components/quote/CertificatePreviewModal";

function parseIsoDate(iso: string | undefined): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
  if (!match) return null;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatLongUkDate(date: Date): string {
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function getPolicyDateLabels(iso: string | undefined): {
  startLabel: string;
  endLabel: string;
} {
  const start = parseIsoDate(iso);
  if (!start) {
    return {
      startLabel: COVER_DETAILS.startDateLabel,
      endLabel: COVER_DETAILS.endDateLabel,
    };
  }
  const end = new Date(start.getFullYear() + 1, start.getMonth(), start.getDate() - 1);
  return {
    startLabel: formatLongUkDate(start),
    endLabel: formatLongUkDate(end),
  };
}

function formatGbp(raw: string | undefined, fallback: number): string {
  const numeric = Number((raw || "").replace(/[,£\s]/g, "").trim());
  const value = Number.isFinite(numeric) && numeric > 0 ? numeric : fallback;
  return `£${value.toLocaleString("en-GB")}`;
}

export default function QuoteReviewPage() {
  const router = useRouter();

  const answers = useHearthStore((s) => s.answers);
  const quoteId = useHearthStore((s) => s.quoteId);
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

  const plLimitNumeric = Number(answers.publicLiabilityLimit || "1000000");
  const formattedPlLimit = `Up to £${plLimitNumeric.toLocaleString("en-GB")}`;
  const shortPlLimit = `£${plLimitNumeric / 1000000}M`;
  const formattedEquipment = formatGbp(answers.equipmentCoverAmount, 15000);
  const formattedTurnover = formatGbp(answers.annualTurnover, 180000);
  const { startLabel, endLabel } = getPolicyDateLabels(answers.coverStartDate);
  const employeeCount = answers.employees ?? 2;

  const handleRetryRecalc = async () => {
    await recalculateQuote(answers.employees ?? 4);
  };

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#E2DDD2] text-xs font-semibold text-[#5C6963]">
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
          <span>Quote reference {quoteId || "QTE-WB-2026"}</span>
        </div>
        <h1 className="text-3xl sm:text-[40px] font-extrabold tracking-[-0.03em] leading-[1.1] text-[#1D1D1D]">
          Business insurance for {answers.businessName || "Willow Bakery"}.
        </h1>
        <p className="text-base sm:text-lg font-medium text-[#5C6963]">
          Review your cover schedule, confirm your details, and accept your rate to proceed.
        </p>
      </div>

      {/* Recalculating Banner */}
      {isRecalculating && (
        <div
          role="status"
          className="p-5 rounded-2xl bg-white border border-[#1D1D1D]/20 shadow-sm flex items-center gap-4"
        >
          <Loader2 className="w-6 h-6 text-[#FF5C00] animate-spin shrink-0" />
          <div>
            <p className="text-sm font-bold text-[#1D1D1D]">
              Recalculating your monthly rate for {employeeCount} employees...
            </p>
            <p className="text-xs text-[#5C6963] mt-0.5">
              Keeping your{" "}
              {answers.coverPublicLiability ? `Public Liability (${shortPlLimit})` : ""}
              {answers.coverPublicLiability && answers.coverBusinessEquipment ? " and " : ""}
              {answers.coverBusinessEquipment ? `Business Equipment (${formattedEquipment})` : ""}{" "}
              cover unchanged.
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
                <p className="text-sm font-bold text-rose-900">
                  Recalculation needed: previous £{currentPrice}/month price is out of date
                </p>
                <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full bg-rose-200 text-rose-900">
                  Out of date
                </span>
              </div>
              <p className="text-xs sm:text-sm text-rose-700 leading-relaxed">
                {quoteError ||
                  `Your updated count of ${employeeCount} employees is saved, but we couldn't fetch the updated rate. Retry recalculation to unlock checkout.`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleRetryRecalc}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retry recalculation ({employeeCount} employees)</span>
          </button>
        </div>
      )}

      {/* Price Updated Explanation Banner */}
      {priceDelta !== null && priceDelta !== 0 && !isRecalculating && (
        <div className="p-5 rounded-2xl bg-white border border-[#1D1D1D]/20 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div
              className={`p-2 rounded-xl text-white shrink-0 ${
                priceDelta > 0 ? "bg-[#1D1D1D]" : "bg-emerald-600"
              }`}
            >
              {priceDelta > 0 ? (
                <TrendingUp className="w-4 h-4" />
              ) : (
                <TrendingDown className="w-4 h-4" />
              )}
            </div>
            <div className="space-y-1">
              <p className="text-sm font-bold text-[#1D1D1D]">
                Quote updated to £{currentPrice}/month (
                {priceDelta > 0 ? `+£${priceDelta}` : `-£${Math.abs(priceDelta)}`}/month)
              </p>
              <p className="text-xs text-[#5C6963] leading-relaxed">
                Your monthly price changed from{" "}
                <span className="line-through text-[#5C6963] tabular-nums">
                  £{previousPrice}
                </span>{" "}
                to{" "}
                <span className="font-semibold text-[#1D1D1D] tabular-nums">
                  £{currentPrice}
                </span>{" "}
                following your update to {quotedEmployees} employees. All cover limits, excess, and exclusions remain unchanged.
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
          <section className="bg-white rounded-2xl border border-[#E2DDD2] shadow-2xs overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 bg-[#FAF9F6] border-b border-[#ECE8DF]">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-lg bg-[#FFF3EC] text-[#FF5C00] flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4 h-4" />
                </span>
                <h2 className="text-sm font-bold tracking-[-0.01em] text-[#1D1D1D]">
                  Cover Schedule
                </h2>
              </div>
              <span className="text-xs font-semibold text-[#5C6963]">
                Tailored to your business
              </span>
            </div>

            <div className="p-6 space-y-5">
              <div className="divide-y divide-[#F1EDE4]">
                {/* Public Liability */}
                <div className="pb-4 flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <Shield className="w-5 h-5 text-[#1D1D1D] shrink-0 mt-0.5" />
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-bold text-[#1D1D1D]">
                          Public Liability
                        </p>
                        {answers.coverPublicLiability ? (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[10px] font-bold text-emerald-800">
                            Included
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full bg-[#F3F1EC] text-[10px] font-semibold text-[#5C6963]">
                            Not included
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#5C6963] mt-1">
                        Customer injury and third-party property damage on your premises.
                      </p>
                    </div>
                  </div>
                  <span className="text-sm font-bold text-[#1D1D1D] shrink-0 tabular-nums">
                    {answers.coverPublicLiability ? formattedPlLimit : "—"}
                  </span>
                </div>

                {/* Business Equipment */}
                <div className="py-4 flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <Wrench className="w-5 h-5 text-[#1D1D1D] shrink-0 mt-0.5" />
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-bold text-[#1D1D1D]">
                          Business Equipment
                        </p>
                        {answers.coverBusinessEquipment ? (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[10px] font-bold text-emerald-800">
                            Included
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full bg-[#F3F1EC] text-[10px] font-semibold text-[#5C6963]">
                            Not included
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#5C6963] mt-1">
                        Ovens, mixers, display counters, and POS hardware kept on site.
                      </p>
                      {answers.coverBusinessEquipment && (
                        <p className="text-xs font-semibold text-[#1D1D1D] mt-1.5">
                          Excess: {COVER_DETAILS.equipmentExcess}
                        </p>
                      )}
                    </div>
                  </div>
                  <span className="text-sm font-bold text-[#1D1D1D] shrink-0 tabular-nums">
                    {answers.coverBusinessEquipment ? formattedEquipment : "—"}
                  </span>
                </div>
              </div>

              {/* Exclusion Note */}
              <div className="flex items-start gap-3 p-4 rounded-xl bg-[#FFF9F5] border border-[#FFD6BC]">
                <Info className="w-4 h-4 text-[#FF5C00] shrink-0 mt-0.5" />
                <div className="text-xs space-y-0.5">
                  <p className="font-bold text-[#1D1D1D]">
                    Policy exclusion: {COVER_DETAILS.exclusion}
                  </p>
                  <p className="text-[#5C6963]">
                    This policy does not cover perishable stock or ingredients lost due to spoilage.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* 2. Saved Business Answers Card (with Edit Employees trigger) */}
          <section className="bg-white rounded-2xl border border-[#E2DDD2] shadow-2xs overflow-hidden">
            <div className="flex items-center justify-between gap-3 px-6 py-4 bg-[#FAF9F6] border-b border-[#ECE8DF]">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-lg bg-[#1D1D1D] text-white flex items-center justify-center shrink-0">
                  <Building2 className="w-4 h-4" />
                </span>
                <div>
                  <h2 className="text-sm font-bold tracking-[-0.01em] text-[#1D1D1D]">
                    Underwriting Summary
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditOpen(true)}
                disabled={isRecalculating}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#D8D3C8] bg-white hover:border-[#1D1D1D] text-xs font-semibold text-[#1D1D1D] transition-colors shrink-0 disabled:opacity-50"
              >
                <Pencil className="w-3 h-3" />
                <span>Edit employees</span>
              </button>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:gap-px bg-[#F2EFE8] text-sm">
              <div className="px-6 py-4 bg-white space-y-0.5">
                <dt className="text-xs font-medium text-[#5C6963]">Business</dt>
                <dd className="font-semibold text-[#1D1D1D]">
                  {answers.businessName}
                </dd>
              </div>
              <div className="px-6 py-4 bg-white space-y-0.5">
                <dt className="text-xs font-medium text-[#5C6963]">Employees</dt>
                <dd className="font-bold text-[#1D1D1D] tabular-nums flex items-center gap-2">
                  <span>{employeeCount} employees</span>
                  {isRecalcFailed && (
                    <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-amber-100 text-amber-900">
                      Pending rate
                    </span>
                  )}
                </dd>
              </div>
              <div className="px-6 py-4 bg-white space-y-0.5">
                <dt className="text-xs font-medium text-[#5C6963]">Address</dt>
                <dd className="font-semibold text-[#1D1D1D]">
                  {answers.businessAddress}
                </dd>
              </div>
              <div className="px-6 py-4 bg-white space-y-0.5">
                <dt className="text-xs font-medium text-[#5C6963]">Annual turnover</dt>
                <dd className="font-semibold text-[#1D1D1D] tabular-nums">
                  {formattedTurnover}
                </dd>
              </div>
            </dl>
          </section>

          {/* 3. Policy Dates, Payment Schedule & Explicit Acceptance Gate */}
          <section className="bg-white rounded-2xl border border-[#E2DDD2] shadow-2xs overflow-hidden">
            <div className="flex items-center gap-2.5 px-6 py-4 bg-[#FAF9F6] border-b border-[#ECE8DF]">
              <span className="w-8 h-8 rounded-lg bg-[#F3F1EC] text-[#1D1D1D] flex items-center justify-center shrink-0">
                <Calendar className="w-4 h-4" />
              </span>
              <h2 className="text-sm font-bold tracking-[-0.01em] text-[#1D1D1D]">
                Policy Term &amp; Declaration
              </h2>
            </div>

            <div className="p-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-xl bg-[#FAF9F6] border border-[#ECE8DF] text-sm">
                <div className="space-y-0.5">
                  <span className="text-xs font-medium text-[#5C6963] block">
                    Cover period
                  </span>
                  <span className="font-bold text-[#1D1D1D] block">
                    {startLabel} to {endLabel}
                  </span>
                </div>
                <div className="space-y-0.5">
                  <span className="text-xs font-medium text-[#5C6963] block">
                    Payment schedule
                  </span>
                  <span className="font-bold text-[#1D1D1D] block tabular-nums">
                    12 monthly payments of £{currentPrice}
                  </span>
                  <span className="text-xs text-[#5C6963] block tabular-nums">
                    £{annualTotal.toLocaleString("en-GB")} annual total · First £{currentPrice} due today · £0 fees
                  </span>
                </div>
              </div>

              {/* Explicit Acceptance Checkbox */}
              <label
                className={`flex items-start gap-3.5 p-4 rounded-xl border-[1.5px] transition-all cursor-pointer ${
                  isRecalcFailed
                    ? "border-[#E6E1D6] bg-[#FAF8F4] opacity-60 cursor-not-allowed"
                    : isAccepted
                    ? "border-[#1D1D1D] bg-[#1D1D1D]/[0.03]"
                    : "border-[#CFCBC2] hover:border-[#1D1D1D]/50 bg-white"
                }`}
              >
                <input
                  type="checkbox"
                  checked={isAccepted}
                  disabled={isRecalcFailed || isRecalculating}
                  onChange={(e) => setAccepted(e.target.checked)}
                  className="mt-1 w-4 h-4 rounded accent-[#1D1D1D] cursor-pointer disabled:cursor-not-allowed"
                />
                <span className="text-sm text-[#1D1D1D] leading-relaxed">
                  I confirm my business details, including <strong className="font-semibold tabular-nums">{employeeCount} {employeeCount === 1 ? "employee" : "employees"}</strong>, are accurate and I accept this{" "}
                  <strong className="font-bold tabular-nums">
                    £{currentPrice}/month
                  </strong>{" "}
                  quote, including the £250 equipment excess and stock-spoilage exclusion.
                </span>
              </label>
            </div>
          </section>
        </div>

        {/* Right Column: Sticky Dark Mini-Certificate Card & Live Price Summary */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
          <div className="bg-white rounded-2xl border border-[#E2DDD2] p-5 shadow-sm space-y-5">
            {/* Dark Mini-Certificate Preview Card */}
            <div className="rounded-xl bg-[#1D1D1D] text-white p-5 relative overflow-hidden">
              <div className="flex items-center justify-between">
                <BrandLogo variant="light" />
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/10 border border-white/10 text-[10px] font-bold uppercase tracking-wider">
                  <CheckCircle2 className="w-3 h-3 text-[#FF5C00]" />
                  <span>Verified Quote</span>
                </span>
              </div>

              <div className="mt-6 space-y-1">
                <p className="text-lg font-bold tracking-tight">
                  {answers.businessName || "Willow Bakery"}
                </p>
                <p className="text-xs text-white/75 line-clamp-1">
                  {answers.businessActivity || "Commercial Business Insurance"} · {employeeCount} employees
                </p>
              </div>

              <div className="mt-5 pt-3.5 border-t border-white/15 flex items-center justify-between text-xs">
                <span className="text-white/75 font-medium">
                  Starts {startLabel}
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
                <span className="text-sm font-semibold text-[#5C6963]">
                  Monthly price
                </span>
                <div className="text-right">
                  {priceDelta !== null && priceDelta !== 0 && !isRecalcFailed && (
                    <span className="text-sm text-[#8E9994] line-through mr-2 tabular-nums">
                      £{previousPrice}
                    </span>
                  )}
                  <span
                    className={`text-3xl font-extrabold tracking-tight tabular-nums ${
                      isRecalcFailed
                        ? "text-[#8E9994] line-through"
                        : "text-[#1D1D1D]"
                    }`}
                  >
                    £{currentPrice}
                  </span>
                  <span className="text-sm font-medium text-[#5C6963]"> / mo</span>
                </div>
              </div>

              {isRecalcFailed ? (
                <p className="text-xs font-medium text-rose-600">
                  Out of date: retry recalculation above to get your current rate.
                </p>
              ) : (
                <div className="flex items-center justify-between text-xs text-[#5C6963] pt-2.5 border-t border-[#F1EDE4] tabular-nums">
                  <span>12 monthly payments · £0 fees</span>
                  <span className="font-bold text-[#1D1D1D]">
                    £{annualTotal.toLocaleString("en-GB")} / year
                  </span>
                </div>
              )}
            </div>

            {/* Primary Checkout CTA */}
            <div className="space-y-2.5">
              <button
                type="button"
                disabled={!canProceedToCheckout}
                onClick={() => router.push("/checkout")}
                className="w-full px-6 py-3.5 rounded-full bg-[#FF5C00] hover:bg-[#E05000] disabled:bg-[#E5E1D8] disabled:text-[#7D8681] disabled:cursor-not-allowed text-white text-base font-bold shadow-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5C00] focus-visible:ring-offset-2"
              >
                Continue to checkout
              </button>

              {!isAccepted && !isRecalcFailed ? (
                <p className="text-xs text-center text-[#5C6963]">
                  Tick the declaration box on the left to unlock checkout.
                </p>
              ) : (
                <p className="inline-flex items-center justify-center gap-1.5 w-full text-xs text-[#5C6963]">
                  <Lock className="w-3 h-3 text-[#1D1D1D]" />
                  <span>Instant policy documents · Cancel anytime</span>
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