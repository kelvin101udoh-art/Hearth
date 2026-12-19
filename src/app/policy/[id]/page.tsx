"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  CheckCircle2,
  Printer,
  RotateCcw,
  ShieldCheck,
  Receipt,
  Calendar,
  Users,
  Info,
  Copy,
  Check,
} from "lucide-react";
import { useHearthStore } from "@/lib/store";
import { COVER_DETAILS } from "@/lib/fixtures";
import { BrandLogo } from "@/components/layout/BrandLogo";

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

function PolicyConfirmationContent() {
  const params = useParams();
  const router = useRouter();

  const answers = useHearthStore((s) => s.answers);
  const monthlyPrice = useHearthStore((s) => s.monthlyPrice);
  const policyReference = useHearthStore((s) => s.policyReference);
  const purchasedAt = useHearthStore((s) => s.purchasedAt);
  const paymentDetails = useHearthStore((s) => s.paymentDetails);
  const resetPrototype = useHearthStore((s) => s.resetPrototype);

  const [mounted, setMounted] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="max-w-3xl mx-auto py-12 text-center text-sm text-[#5C6963]">
        Loading your active policy...
      </div>
    );
  }

  const refCode =
    policyReference ||
    (typeof params.id === "string" ? params.id : COVER_DETAILS.policyReference);
  const agreedPrice = monthlyPrice ?? 82;
  const annualTotal = agreedPrice * 12;
  const employeeCount = answers.employees ?? 4;

  const { startLabel, endLabel } = getPolicyDateLabels(answers.coverStartDate);
  const plLimitNumeric = Number(answers.publicLiabilityLimit || "1000000");
  const formattedPlLimit = `Up to £${plLimitNumeric.toLocaleString("en-GB")}`;
  const formattedEquipment = formatGbp(answers.equipmentCoverAmount, 15000);
  const recipientEmail =
    answers.contactEmail ||
    (paymentDetails.cardholderName
      ? `${paymentDetails.cardholderName.trim().toLowerCase().replace(/\s+/g, ".")}@willowbakery.example`
      : "accounts@willowbakery.example");

  const handleCopyRef = async () => {
    try {
      await navigator.clipboard.writeText(refCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleStartOver = () => {
    resetPrototype();
    router.push("/");
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Confirmation Hero Banner */}
      <div className="bg-[#1D1D1D] text-white rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-xs font-semibold">
            <CheckCircle2 className="w-4 h-4 text-[#FF5C00]" />
            <span>Active Demo Policy</span>
          </div>
          <button
            type="button"
            onClick={handleCopyRef}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-mono text-white/90 transition-colors print:hidden"
          >
            <span>Ref: {refCode}</span>
            {copied ? (
              <Check className="w-3.5 h-3.5 text-emerald-400" />
            ) : (
              <Copy className="w-3.5 h-3.5 text-white/75" />
            )}
          </button>
        </div>

        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-[-0.025em]">
            You&apos;re covered, {answers.businessName || "Willow Bakery"}.
          </h1>
          <p className="text-sm text-white/80 leading-relaxed">
            Your first payment of{" "}
            <span className="text-white font-semibold tabular-nums">
              £{agreedPrice}
            </span>{" "}
            has been received and your policy schedule is active. A copy has been prepared for{" "}
            <span className="text-white font-medium">{recipientEmail}</span>.
          </p>
        </div>

        <div className="pt-1 flex flex-wrap items-center gap-3 print:hidden">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white text-[#1D1D1D] hover:bg-[#FAF8F4] text-sm font-bold transition-colors"
          >
            <Printer className="w-4 h-4" />
            <span>Print certificate</span>
          </button>
          <button
            type="button"
            onClick={handleStartOver}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white/10 hover:bg-white/15 text-white text-sm font-semibold border border-white/15 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Start a new quote</span>
          </button>
        </div>
      </div>

      {/* Printable Certificate & Policy Schedule */}
      <section className="bg-white rounded-3xl border border-[#E6E1D6] overflow-hidden shadow-xs">
        <div className="px-6 sm:px-8 py-5 bg-[#FAF8F4] border-b border-[#E6E1D6] flex items-center justify-between gap-4">
          <BrandLogo showTagline />
          <div className="text-right">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#FF5C00]">
              Certificate of Insurance
            </p>
            <p className="text-sm font-mono font-semibold text-[#1D1D1D] mt-0.5">
              {refCode}
            </p>
          </div>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          {/* Insured Business & Core Facts */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pb-6 border-b border-[#F1EDE4]">
            <div className="space-y-1">
              <p className="text-xs font-medium text-[#5C6963]">Insured business</p>
              <p className="text-base font-bold text-[#1D1D1D]">
                {answers.businessName || "Willow Bakery"}
              </p>
              <p className="text-xs text-[#5C6963]">
                {answers.businessActivity ||
                  "Retail bakery selling bread, cakes and pastries"}
              </p>
              <p className="text-xs text-[#5C6963]">
                {answers.businessAddress || "24 Willow Lane, Bristol, BS1 4QA"}
              </p>
            </div>

            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-2.5">
                <Calendar className="w-4 h-4 text-[#1D1D1D] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-[#5C6963]">Cover dates</p>
                  <p className="font-semibold text-[#1D1D1D]">
                    {startLabel} to {endLabel}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Users className="w-4 h-4 text-[#1D1D1D] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs text-[#5C6963]">Team covered</p>
                  <p className="font-semibold text-[#1D1D1D] tabular-nums">
                    {employeeCount} {employeeCount === 1 ? "employee" : "employees"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Cover Limits */}
          <div className="space-y-3 pb-6 border-b border-[#F1EDE4]">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#1D1D1D]">
              <ShieldCheck className="w-4 h-4 text-[#FF5C00]" />
              <span>Agreed Cover</span>
            </div>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="p-4 rounded-xl bg-[#FAF8F4] border border-[#E6E1D6]">
                <dt className="text-xs text-[#5C6963]">Public Liability</dt>
                <dd className="font-bold text-[#1D1D1D] mt-0.5 tabular-nums">
                  {answers.coverPublicLiability ? formattedPlLimit : "Not included"}
                </dd>
              </div>
              <div className="p-4 rounded-xl bg-[#FAF8F4] border border-[#E6E1D6]">
                <dt className="text-xs text-[#5C6963]">Business Equipment</dt>
                <dd className="font-bold text-[#1D1D1D] mt-0.5 tabular-nums">
                  {answers.coverBusinessEquipment ? formattedEquipment : "Not included"}
                </dd>
                {answers.coverBusinessEquipment && (
                  <dd className="text-xs text-[#5C6963] mt-0.5">
                    Excess: {COVER_DETAILS.equipmentExcess}
                  </dd>
                )}
              </div>
            </dl>
            <div className="flex items-center gap-2 text-xs text-[#FF5C00] font-medium">
              <Info className="w-3.5 h-3.5 shrink-0" />
              <span>Exclusion: {COVER_DETAILS.exclusion} is not covered.</span>
            </div>
          </div>

          {/* Payment Receipt */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#1D1D1D]">
              <Receipt className="w-4 h-4 text-[#1D1D1D]" />
              <span>Payment Receipt</span>
            </div>
            <dl className="divide-y divide-[#F1EDE4] text-sm">
              <div className="py-2.5 flex justify-between gap-2">
                <dt className="text-[#5C6963]">Status</dt>
                <dd className="font-semibold text-[#1D1D1D]">Paid (Demo)</dd>
              </div>
              <div className="py-2.5 flex justify-between gap-2">
                <dt className="text-[#5C6963]">Amount paid today</dt>
                <dd className="font-bold text-[#1D1D1D] tabular-nums">
                  £{agreedPrice}.00
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-2 items-baseline">
                <dt className="text-[#5C6963]">Agreed schedule</dt>
                <dd className="text-right tabular-nums">
                  <span className="font-semibold text-[#1D1D1D] block">
                    12 monthly payments of £{agreedPrice}
                  </span>
                  <span className="text-xs text-[#5C6963] block">
                    £{annualTotal.toLocaleString("en-GB")} annual total · £0 fees
                  </span>
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-2">
                <dt className="text-[#5C6963]">Additional fees</dt>
                <dd className="font-semibold text-[#1D1D1D] tabular-nums">£0.00</dd>
              </div>
              {purchasedAt && (
                <div className="py-2.5 flex justify-between gap-2">
                  <dt className="text-[#5C6963]">Issued</dt>
                  <dd className="font-semibold text-[#1D1D1D]">
                    {new Date(purchasedAt).toLocaleString("en-GB", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </dd>
                </div>
              )}
            </dl>
          </div>
        </div>
      </section>
    </div>
  );
}

export default function PolicyConfirmationPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-3xl mx-auto py-12 text-center text-sm text-[#5C6963]">
          Loading your active policy...
        </div>
      }
    >
      <PolicyConfirmationContent />
    </Suspense>
  );
}