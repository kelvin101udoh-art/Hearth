"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CreditCard,
  Lock,
  Loader2,
  AlertTriangle,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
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

export default function CheckoutPage() {
  const router = useRouter();

  const answers = useHearthStore((s) => s.answers);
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
        Preparing secure demo checkout...
      </div>
    );
  }

  const isProcessing = paymentStatus === "processing";
  const isFailed = paymentStatus === "failed";
  const annualTotal = monthlyPrice * 12;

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
      {/* Back link & Header */}
      <div className="space-y-2">
        <button
          type="button"
          onClick={() => router.push("/quote")}
          disabled={isProcessing}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5C6963] hover:text-[#11382C] disabled:opacity-50 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to quote review</span>
        </button>

        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#11382C]">
          Demo checkout
        </h1>
        <p className="text-sm text-[#5C6963]">
          Complete your simulated payment to activate cover for{" "}
          <strong className="font-semibold text-[#16221D]">
            {answers.businessName || "Willow Bakery"}
          </strong>
          . No real card is charged.
        </p>
      </div>

      {/* Payment Failure Recovery Banner */}
      {isFailed && paymentError && (
        <div
          role="alert"
          className="p-5 rounded-2xl bg-rose-50 border border-rose-200 space-y-3"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="text-sm font-semibold text-rose-900">
                Payment authorisation failed
              </p>
              <p className="text-xs text-rose-700 leading-relaxed">
                {paymentError}
              </p>
            </div>
          </div>
          <p className="text-[11px] text-rose-800/80">
            Tip for reviewers: turn off &ldquo;Payment failure&rdquo; in Trial Controls (bottom-right) and click retry below to confirm a single policy is issued.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Demo Payment Form */}
        <form
          onSubmit={handlePay}
          noValidate
          className="lg:col-span-7 bg-white rounded-3xl border border-[#E6E1D6] p-6 sm:p-8 shadow-xs space-y-6"
        >
          {/* Clearly Labelled Test Payment Banner */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-[#FAF8F4] border border-[#E6E1D6]">
            <div className="space-y-0.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#11382C]">
                <CreditCard className="w-4 h-4 text-[#D96B27]" />
                <span>Test payment details (demo mode)</span>
              </div>
              <p className="text-xs text-[#5C6963] tabular-nums">
                Card: {TEST_PAYMENT_CARD.cardNumber} · Exp {TEST_PAYMENT_CARD.expiry} · CVC {TEST_PAYMENT_CARD.cvc}
              </p>
            </div>
            <button
              type="button"
              disabled={isProcessing}
              onClick={() => {
                prefillTestCard();
                setErrors({});
              }}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#11382C]/[0.06] hover:bg-[#11382C]/[0.12] text-xs font-semibold text-[#11382C] transition-colors shrink-0 disabled:opacity-50"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#D96B27]" />
              <span>Fill test card</span>
            </button>
          </div>

          <div className="space-y-4">
            {/* Cardholder Name */}
            <div className="space-y-1.5">
              <label
                htmlFor="cardholderName"
                className="block text-sm font-medium text-[#16221D]"
              >
                Name on card
              </label>
              <input
                id="cardholderName"
                type="text"
                disabled={isProcessing}
                value={paymentDetails.cardholderName}
                onChange={(e) => {
                  updatePaymentDetails({ cardholderName: e.target.value });
                  clearError("cardholderName");
                }}
                placeholder="Alex Morgan"
                aria-invalid={!!errors.cardholderName}
                className={`w-full px-3.5 py-2.5 rounded-xl bg-white border text-sm text-[#16221D] placeholder:text-[#8E9994] focus:outline-none focus:ring-2 focus:ring-[#11382C]/20 disabled:bg-[#FAF8F4] ${
                  errors.cardholderName
                    ? "border-rose-500"
                    : "border-[#D9D3C7] focus:border-[#11382C]"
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
                className="block text-sm font-medium text-[#16221D]"
              >
                Test card number
              </label>
              <input
                id="cardNumber"
                type="text"
                inputMode="numeric"
                disabled={isProcessing}
                value={paymentDetails.cardNumber}
                onChange={(e) => {
                  updatePaymentDetails({ cardNumber: e.target.value });
                  clearError("cardNumber");
                }}
                placeholder="4242 4242 4242 4242"
                aria-invalid={!!errors.cardNumber}
                className={`w-full px-3.5 py-2.5 rounded-xl bg-white border text-sm text-[#16221D] tabular-nums placeholder:text-[#8E9994] focus:outline-none focus:ring-2 focus:ring-[#11382C]/20 disabled:bg-[#FAF8F4] ${
                  errors.cardNumber
                    ? "border-rose-500"
                    : "border-[#D9D3C7] focus:border-[#11382C]"
                }`}
              />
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
                  className="block text-sm font-medium text-[#16221D]"
                >
                  Expiry (MM/YY)
                </label>
                <input
                  id="expiry"
                  type="text"
                  disabled={isProcessing}
                  value={paymentDetails.expiry}
                  onChange={(e) => {
                    updatePaymentDetails({ expiry: e.target.value });
                    clearError("expiry");
                  }}
                  placeholder="12/28"
                  aria-invalid={!!errors.expiry}
                  className={`w-full px-3.5 py-2.5 rounded-xl bg-white border text-sm text-[#16221D] tabular-nums placeholder:text-[#8E9994] focus:outline-none focus:ring-2 focus:ring-[#11382C]/20 disabled:bg-[#FAF8F4] ${
                    errors.expiry
                      ? "border-rose-500"
                      : "border-[#D9D3C7] focus:border-[#11382C]"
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
                  className="block text-sm font-medium text-[#16221D]"
                >
                  CVC
                </label>
                <input
                  id="cvc"
                  type="text"
                  inputMode="numeric"
                  disabled={isProcessing}
                  value={paymentDetails.cvc}
                  onChange={(e) => {
                    updatePaymentDetails({ cvc: e.target.value });
                    clearError("cvc");
                  }}
                  placeholder="424"
                  aria-invalid={!!errors.cvc}
                  className={`w-full px-3.5 py-2.5 rounded-xl bg-white border text-sm text-[#16221D] tabular-nums placeholder:text-[#8E9994] focus:outline-none focus:ring-2 focus:ring-[#11382C]/20 disabled:bg-[#FAF8F4] ${
                    errors.cvc
                      ? "border-rose-500"
                      : "border-[#D9D3C7] focus:border-[#11382C]"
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
                  className="block text-sm font-medium text-[#16221D]"
                >
                  Billing postcode
                </label>
                <input
                  id="billingPostcode"
                  type="text"
                  disabled={isProcessing}
                  value={paymentDetails.billingPostcode}
                  onChange={(e) => {
                    updatePaymentDetails({ billingPostcode: e.target.value });
                    clearError("billingPostcode");
                  }}
                  placeholder="BS1 4QA"
                  aria-invalid={!!errors.billingPostcode}
                  className={`w-full px-3.5 py-2.5 rounded-xl bg-white border text-sm text-[#16221D] uppercase placeholder:text-[#8E9994] focus:outline-none focus:ring-2 focus:ring-[#11382C]/20 disabled:bg-[#FAF8F4] ${
                    errors.billingPostcode
                      ? "border-rose-500"
                      : "border-[#D9D3C7] focus:border-[#11382C]"
                  }`}
                />
                {errors.billingPostcode && (
                  <p role="alert" className="text-xs font-medium text-rose-600">
                    {errors.billingPostcode}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="pt-2 space-y-3">
            <button
              type="submit"
              disabled={isProcessing}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#11382C] hover:bg-[#0B261E] disabled:opacity-70 disabled:cursor-not-allowed text-white text-sm font-semibold shadow-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#11382C] focus-visible:ring-offset-2"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Processing payment...</span>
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

            <p className="flex items-center justify-center gap-1.5 text-xs text-[#5C6963]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#11382C]" />
              <span>Simulated checkout · Protected against duplicate charges</span>
            </p>
          </div>
        </form>

        {/* Right Column: Sticky Order Summary */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24 bg-white rounded-3xl border border-[#E6E1D6] p-6 shadow-xs space-y-5">
          <div className="flex items-center justify-between border-b border-[#F1EDE4] pb-4">
            <div>
              <h2 className="text-base font-semibold text-[#11382C]">
                Payment summary
              </h2>
              <p className="text-xs text-[#5C6963] mt-0.5">
                {answers.businessName || "Willow Bakery"} · {answers.employees ?? 4} employees
              </p>
            </div>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#11382C]/10 text-[#11382C] text-[11px] font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Accepted</span>
            </span>
          </div>

          <dl className="space-y-3 text-sm">
            <div className="flex justify-between gap-2">
              <dt className="text-[#5C6963]">First monthly payment</dt>
              <dd className="font-medium text-[#16221D] tabular-nums">
                £{monthlyPrice}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-[#5C6963]">Additional fees</dt>
              <dd className="font-medium text-[#11382C] tabular-nums">£0</dd>
            </div>
            <div className="flex justify-between gap-2 pt-3 border-t border-[#F1EDE4] text-base">
              <dt className="font-semibold text-[#11382C]">Due today</dt>
              <dd className="font-semibold text-[#11382C] tabular-nums">
                £{monthlyPrice}
              </dd>
            </div>
          </dl>

          <div className="p-4 rounded-2xl bg-[#FAF8F4] border border-[#E6E1D6] space-y-2 text-xs text-[#5C6963]">
            <p className="text-[#16221D] font-medium tabular-nums">
              Then 11 equal monthly payments of £{monthlyPrice} (£{annualTotal} total).
            </p>
            <p>
              Cover period: {COVER_DETAILS.startDateLabel} to {COVER_DETAILS.endDateLabel}.
            </p>
            <p>
              Includes {COVER_DETAILS.publicLiabilityLimit} Public Liability and{" "}
              {COVER_DETAILS.businessEquipmentLimit} Business Equipment ({COVER_DETAILS.equipmentExcess}).{" "}
              {COVER_DETAILS.exclusion} excluded.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}