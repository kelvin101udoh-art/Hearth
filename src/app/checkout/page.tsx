"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CreditCard,
  Lock,
  Loader2,
  AlertTriangle,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  Check,
  Info,
  Pencil,
} from "lucide-react";
import { useHearthStore } from "@/lib/store";
import { checkoutSchema } from "@/lib/schema";
import { COVER_DETAILS, TEST_PAYMENT_CARD } from "@/lib/fixtures";

type FieldErrors = Partial<
  Record<
    "cardholderName" | "cardNumber" | "expiry" | "cvc" | "billingPostcode",
    string
  >
>;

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

function formatCardNumberInput(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, "$1 ");
}

function formatExpiryInput(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 4);
  if (digits.length >= 3) {
    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  }
  return digits;
}

export default function CheckoutPage() {
  const router = useRouter();

  const answers = useHearthStore((s) => s.answers);
  const quoteId = useHearthStore((s) => s.quoteId);
  const monthlyPrice = useHearthStore((s) => s.monthlyPrice);
  const isPriceStale = useHearthStore((s) => s.isPriceStale);
  const isAccepted = useHearthStore((s) => s.isAccepted);

  const paymentStatus = useHearthStore((s) => s.paymentStatus);
  const paymentError = useHearthStore((s) => s.paymentError);
  const paymentDetails = useHearthStore((s) => s.paymentDetails);
  const policyReference = useHearthStore((s) => s.policyReference);

  const updatePaymentDetails = useHearthStore((s) => s.updatePaymentDetails);
  const prefillTestCard = useHearthStore((s) => s.prefillTestCard);
  const submitPayment = useHearthStore((s) => s.submitPayment);

  const [mounted, setMounted] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});

  useEffect(() => {
    setMounted(true);
  }, []);

  // Route guards: if already purchased, go to policy; if unaccepted/stale, go back to quote
  useEffect(() => {
    if (!mounted) return;
    if (policyReference) {
      router.replace(`/policy/${policyReference}`);
      return;
    }
    if (!isAccepted || isPriceStale || monthlyPrice === null) {
      router.replace("/quote");
    }
  }, [mounted, policyReference, isAccepted, isPriceStale, monthlyPrice, router]);

  if (
    !mounted ||
    policyReference ||
    !isAccepted ||
    isPriceStale ||
    monthlyPrice === null
  ) {
    return (
      <div className="max-w-5xl mx-auto py-12 text-center text-sm text-[#5C6963]">
        Preparing secure checkout...
      </div>
    );
  }

  const isProcessing = paymentStatus === "processing";
  const isFailed = paymentStatus === "failed";
  const annualTotal = monthlyPrice * 12;
  const employeeCount = answers.employees ?? 4;

  const { startLabel, endLabel } = getPolicyDateLabels(answers.coverStartDate);
  const plLimitNumeric = Number(answers.publicLiabilityLimit || "1000000");
  const formattedPlLimit = `Up to £${plLimitNumeric.toLocaleString("en-GB")}`;
  const formattedEquipment = formatGbp(answers.equipmentCoverAmount, 15000);

  const clearError = (field: keyof FieldErrors) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isProcessing) return;

    const result = checkoutSchema.safeParse(paymentDetails);
    if (!result.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of result.error.issues) {
        const key = issue.path[0] as keyof FieldErrors;
        if (key && !nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    const ok = await submitPayment();
    if (ok) {
      router.push(`/policy/${COVER_DETAILS.policyReference}`);
    }
  };

  return (
    <div className="space-y-6">
      {/* Clean Enterprise Header (No redundant back arrow) */}
      <div className="space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#E2DDD2] text-xs font-semibold text-[#5C6963]">
          <Lock className="w-3 h-3 text-emerald-600" />
          <span>Secure checkout · Demo mode (no real charge)</span>
        </div>
        <h1 className="text-3xl sm:text-[40px] font-extrabold tracking-[-0.03em] leading-[1.1] text-[#1D1D1D]">
          Complete your purchase.
        </h1>
        <p className="text-base sm:text-lg font-medium text-[#5C6963]">
          Activate instant commercial cover for{" "}
          <strong className="font-bold text-[#1D1D1D]">
            {answers.businessName || "Willow Bakery"}
          </strong>
          .
        </p>
      </div>

      {/* Payment Failure Recovery Banner */}
      {isFailed && paymentError && (
        <div
          role="alert"
          className="p-5 rounded-2xl bg-rose-50 border border-rose-200 space-y-2"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="text-sm font-bold text-rose-900">
                Payment authorisation failed
              </p>
              <p className="text-xs sm:text-sm text-rose-700 leading-relaxed">
                {paymentError}
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Stripe-grade Payment Form */}
        <form
          onSubmit={handlePay}
          noValidate
          className="lg:col-span-7 bg-white rounded-2xl border border-[#E2DDD2] shadow-xs overflow-hidden"
        >
          {/* Card Header */}
          <div className="flex items-center justify-between px-6 py-4 bg-[#FAF9F6] border-b border-[#ECE8DF]">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg bg-[#1D1D1D] text-white flex items-center justify-center shrink-0">
                <CreditCard className="w-4 h-4" />
              </span>
              <h2 className="text-sm font-bold tracking-[-0.01em] text-[#1D1D1D]">
                Card Payment
              </h2>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="px-2 py-0.5 rounded bg-white border border-[#E2DDD2] text-[10px] font-extrabold tracking-wider text-[#1A1F71]">
                VISA
              </span>
              <span className="px-2 py-0.5 rounded bg-white border border-[#E2DDD2] text-[10px] font-extrabold tracking-wider text-[#EB001B]">
                MC
              </span>
              <span className="px-2 py-0.5 rounded bg-white border border-[#E2DDD2] text-[10px] font-extrabold tracking-wider text-[#006FCF]">
                AMEX
              </span>
            </div>
          </div>

          {/* Slim Developer Test-Card Utility Strip */}
          <div className="px-6 py-3 bg-[#FFF9F5] border-b border-[#FFE4D1] flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs text-[#5C6963] tabular-nums">
              <span className="font-bold text-[#1D1D1D]">Test card:</span>{" "}
              {TEST_PAYMENT_CARD.cardNumber} · {TEST_PAYMENT_CARD.expiry} · CVC{" "}
              {TEST_PAYMENT_CARD.cvc}
            </div>
            <button
              type="button"
              disabled={isProcessing}
              onClick={() => {
                prefillTestCard();
                setErrors({});
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#FFD6BC] hover:border-[#FF5C00] text-xs font-bold text-[#1D1D1D] transition-colors disabled:opacity-50"
            >
              <Sparkles className="w-3 h-3 text-[#FF5C00]" />
              <span>Autofill test card</span>
            </button>
          </div>

          <div className="p-6 sm:p-7 space-y-5">
            {/* Cardholder Name */}
            <div className="space-y-1.5">
              <label
                htmlFor="cardholderName"
                className="block text-sm font-semibold text-[#1D1D1D]"
              >
                Cardholder name
              </label>
              <input
                id="cardholderName"
                type="text"
                autoComplete="cc-name"
                disabled={isProcessing}
                value={paymentDetails.cardholderName}
                onChange={(e) => {
                  updatePaymentDetails({ cardholderName: e.target.value });
                  clearError("cardholderName");
                }}
                placeholder="Alex Morgan"
                aria-invalid={!!errors.cardholderName}
                className={`w-full px-3.5 py-2.5 rounded-xl bg-white border text-sm text-[#1D1D1D] placeholder:text-[#9AA39E] focus:outline-none focus:ring-2 focus:ring-[#1D1D1D]/15 disabled:bg-[#FAF8F4] transition-colors ${
                  errors.cardholderName
                    ? "border-rose-500"
                    : "border-[#D8D3C8] focus:border-[#1D1D1D]"
                }`}
              />
              {errors.cardholderName && (
                <p role="alert" className="text-xs font-medium text-rose-600">
                  {errors.cardholderName}
                </p>
              )}
            </div>

            {/* Card Number */}
            <div className="space-y-1.5">
              <label
                htmlFor="cardNumber"
                className="block text-sm font-semibold text-[#1D1D1D]"
              >
                Card number
              </label>
              <div className="relative">
                <input
                  id="cardNumber"
                  type="text"
                  inputMode="numeric"
                  autoComplete="cc-number"
                  disabled={isProcessing}
                  value={paymentDetails.cardNumber}
                  onChange={(e) => {
                    updatePaymentDetails({
                      cardNumber: formatCardNumberInput(e.target.value),
                    });
                    clearError("cardNumber");
                  }}
                  placeholder="4242 4242 4242 4242"
                  aria-invalid={!!errors.cardNumber}
                  className={`w-full pl-3.5 pr-10 py-2.5 rounded-xl bg-white border text-sm text-[#1D1D1D] tabular-nums placeholder:text-[#9AA39E] focus:outline-none focus:ring-2 focus:ring-[#1D1D1D]/15 disabled:bg-[#FAF8F4] transition-colors ${
                    errors.cardNumber
                      ? "border-rose-500"
                      : "border-[#D8D3C8] focus:border-[#1D1D1D]"
                  }`}
                />
                <Lock className="w-4 h-4 text-[#9AA39E] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
              {errors.cardNumber && (
                <p role="alert" className="text-xs font-medium text-rose-600">
                  {errors.cardNumber}
                </p>
              )}
            </div>

            {/* Expiry, CVC & Postcode */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="expiry"
                  className="block text-sm font-semibold text-[#1D1D1D]"
                >
                  Expiry
                </label>
                <input
                  id="expiry"
                  type="text"
                  inputMode="numeric"
                  autoComplete="cc-exp"
                  disabled={isProcessing}
                  value={paymentDetails.expiry}
                  onChange={(e) => {
                    updatePaymentDetails({
                      expiry: formatExpiryInput(e.target.value),
                    });
                    clearError("expiry");
                  }}
                  placeholder="MM/YY"
                  aria-invalid={!!errors.expiry}
                  className={`w-full px-3.5 py-2.5 rounded-xl bg-white border text-sm text-[#1D1D1D] tabular-nums placeholder:text-[#9AA39E] focus:outline-none focus:ring-2 focus:ring-[#1D1D1D]/15 disabled:bg-[#FAF8F4] transition-colors ${
                    errors.expiry
                      ? "border-rose-500"
                      : "border-[#D8D3C8] focus:border-[#1D1D1D]"
                  }`}
                />
                {errors.expiry && (
                  <p role="alert" className="text-xs font-medium text-rose-600">
                    {errors.expiry}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="cvc"
                  className="block text-sm font-semibold text-[#1D1D1D]"
                >
                  CVC
                </label>
                <input
                  id="cvc"
                  type="text"
                  inputMode="numeric"
                  autoComplete="cc-csc"
                  maxLength={4}
                  disabled={isProcessing}
                  value={paymentDetails.cvc}
                  onChange={(e) => {
                    updatePaymentDetails({
                      cvc: e.target.value.replace(/\D/g, "").slice(0, 4),
                    });
                    clearError("cvc");
                  }}
                  placeholder="424"
                  aria-invalid={!!errors.cvc}
                  className={`w-full px-3.5 py-2.5 rounded-xl bg-white border text-sm text-[#1D1D1D] tabular-nums placeholder:text-[#9AA39E] focus:outline-none focus:ring-2 focus:ring-[#1D1D1D]/15 disabled:bg-[#FAF8F4] transition-colors ${
                    errors.cvc
                      ? "border-rose-500"
                      : "border-[#D8D3C8] focus:border-[#1D1D1D]"
                  }`}
                />
                {errors.cvc && (
                  <p role="alert" className="text-xs font-medium text-rose-600">
                    {errors.cvc}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="billingPostcode"
                  className="block text-sm font-semibold text-[#1D1D1D]"
                >
                  Billing postcode
                </label>
                <input
                  id="billingPostcode"
                  type="text"
                  autoComplete="postal-code"
                  disabled={isProcessing}
                  value={paymentDetails.billingPostcode}
                  onChange={(e) => {
                    updatePaymentDetails({
                      billingPostcode: e.target.value.toUpperCase(),
                    });
                    clearError("billingPostcode");
                  }}
                  placeholder="BS1 4QA"
                  aria-invalid={!!errors.billingPostcode}
                  className={`w-full px-3.5 py-2.5 rounded-xl bg-white border text-sm text-[#1D1D1D] uppercase placeholder:text-[#9AA39E] focus:outline-none focus:ring-2 focus:ring-[#1D1D1D]/15 disabled:bg-[#FAF8F4] transition-colors ${
                    errors.billingPostcode
                      ? "border-rose-500"
                      : "border-[#D8D3C8] focus:border-[#1D1D1D]"
                  }`}
                />
                {errors.billingPostcode && (
                  <p role="alert" className="text-xs font-medium text-rose-600">
                    {errors.billingPostcode}
                  </p>
                )}
              </div>
            </div>

            {/* Submit CTA + Trust Footer */}
            <div className="pt-3 space-y-3">
              <button
                type="submit"
                disabled={isProcessing}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full bg-[#FF5C00] hover:bg-[#E05000] disabled:opacity-70 disabled:cursor-not-allowed text-white text-base font-bold shadow-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5C00] focus-visible:ring-offset-2"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Authorising payment...</span>
                  </>
                ) : isFailed ? (
                  <>
                    <RefreshCw className="w-4 h-4" />
                    <span>Retry payment · £{monthlyPrice} due today</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    <span>Pay £{monthlyPrice} &amp; activate policy</span>
                  </>
                )}
              </button>

              <div className="space-y-2 text-center text-xs text-[#5C6963]">
                <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#1D1D1D]" />
                    <span>256-bit encrypted</span>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>Duplicate-charge protected</span>
                </div>
                <div>
                  <button
                    type="button"
                    disabled={isProcessing}
                    onClick={() => router.push("/quote")}
                    className="underline underline-offset-4 hover:text-[#1D1D1D] disabled:opacity-50 transition-colors"
                  >
                    Review quote terms
                  </button>
                </div>
              </div>
            </div>
          </div>
        </form>

        {/* Right Column: Sticky Order Summary */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24 bg-white rounded-2xl border border-[#E2DDD2] shadow-sm overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 bg-[#FAF9F6] border-b border-[#ECE8DF]">
            <div>
              <h2 className="text-sm font-bold tracking-[-0.01em] text-[#1D1D1D]">
                Order Summary
              </h2>
              <p className="text-xs text-[#5C6963]">
                Quote {quoteId || "QTE-WB-2026"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => router.push("/quote")}
              disabled={isProcessing}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#D8D3C8] bg-white hover:border-[#1D1D1D] text-xs font-semibold text-[#1D1D1D] transition-colors disabled:opacity-50"
            >
              <Pencil className="w-3 h-3" />
              <span>Edit quote</span>
            </button>
          </div>

          <div className="p-6 space-y-5">
            {/* Business + Accepted Badge */}
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#F1EDE4]">
              <div>
                <p className="text-sm font-bold text-[#1D1D1D]">
                  {answers.businessName || "Willow Bakery"}
                </p>
                <p className="text-xs text-[#5C6963] mt-0.5">
                  {employeeCount} {employeeCount === 1 ? "employee" : "employees"} · {startLabel} – {endLabel}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold shrink-0">
                <CheckCircle2 className="w-3 h-3" />
                <span>Accepted</span>
              </span>
            </div>

            {/* Pricing Breakdown */}
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between gap-2">
                <dt className="text-[#5C6963]">First monthly payment</dt>
                <dd className="font-semibold text-[#1D1D1D] tabular-nums">
                  £{monthlyPrice}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[#5C6963]">Instalment fees (0% APR)</dt>
                <dd className="font-semibold text-emerald-700 tabular-nums">£0</dd>
              </div>
              <div className="flex justify-between items-baseline gap-2 pt-3 border-t border-[#F1EDE4]">
                <dt className="text-base font-bold text-[#1D1D1D]">Due today</dt>
                <dd className="text-2xl font-extrabold text-[#1D1D1D] tabular-nums">
                  £{monthlyPrice}
                </dd>
              </div>
            </dl>

            <p className="text-xs text-[#5C6963] tabular-nums">
              Followed by 11 monthly payments of £{monthlyPrice} · £{annualTotal.toLocaleString("en-GB")} annual total
            </p>

            {/* Structured Cover Checklist */}
            <div className="pt-4 border-t border-[#F1EDE4] space-y-2.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#5C6963]">
                Included in your policy
              </p>
              <ul className="space-y-2 text-xs text-[#1D1D1D]">
                {answers.coverPublicLiability && (
                  <li className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>
                      <strong className="font-semibold">{formattedPlLimit}</strong> Public Liability
                    </span>
                  </li>
                )}
                {answers.coverBusinessEquipment && (
                  <li className="flex items-start gap-2">
                    <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                    <span>
                      <strong className="font-semibold">{formattedEquipment}</strong> Business Equipment ({COVER_DETAILS.equipmentExcess})
                    </span>
                  </li>
                )}
                <li className="flex items-start gap-2 text-[#5C6963]">
                  <Info className="w-3.5 h-3.5 text-[#FF5C00] shrink-0 mt-0.5" />
                  <span>{COVER_DETAILS.exclusion} excluded</span>
                </li>
              </ul>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}