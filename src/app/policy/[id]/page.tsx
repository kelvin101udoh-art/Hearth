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
  Download,
  Building2,
  FileCheck2,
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
  const quoteId = useHearthStore((s) => s.quoteId);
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
      <div className="max-w-4xl mx-auto py-12 text-center text-sm text-[#5C6963]">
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
  const businessName = answers.businessName || "Willow Bakery";
  const recipientEmail =
    answers.contactEmail ||
    (paymentDetails.cardholderName
      ? `${paymentDetails.cardholderName.trim().toLowerCase().replace(/\s+/g, ".")}@willowbakery.example`
      : "accounts@willowbakery.example");

  const issuedLabel = purchasedAt
    ? new Date(purchasedAt).toLocaleString("en-GB", {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "Issued in demo session";

  const handleCopyRef = async () => {
    try {
      await navigator.clipboard.writeText(refCode);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleDownloadSchedule = () => {
    const lines = [
      `CERTIFICATE OF INSURANCE (DEMO)`,
      `Policy Reference: ${refCode}`,
      `Quote Reference: ${quoteId || "QTE-WB-2026"}`,
      `Status: Active (Demo)`,
      `Issued: ${issuedLabel}`,
      ``,
      `Insured Business: ${businessName}`,
      `Activity: ${answers.businessActivity || "Commercial business"}`,
      `Address: ${answers.businessAddress || "24 Willow Lane, Bristol, BS1 4QA"}`,
      `Employees Covered: ${employeeCount}`,
      `Cover Period: ${startLabel} to ${endLabel}`,
      ``,
      `Agreed Cover:`,
      `- Public Liability: ${answers.coverPublicLiability ? formattedPlLimit : "Not included"}`,
      `- Business Equipment: ${answers.coverBusinessEquipment ? `${formattedEquipment} (Excess: ${COVER_DETAILS.equipmentExcess})` : "Not included"}`,
      `- Exclusion: ${COVER_DETAILS.exclusion}`,
      ``,
      `Payment Receipt:`,
      `- Paid today: £${agreedPrice}.00`,
      `- Schedule: 12 monthly payments of £${agreedPrice} · £${annualTotal.toLocaleString("en-GB")} annual total`,
      `- Fees: £0.00`,
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${refCode}-policy-schedule.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleStartOver = () => {
    resetPrototype();
    router.push("/");
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Top Status & Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-white border border-[#E2DDD2] shadow-2xs print:hidden">
        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 font-bold">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Active Demo Policy</span>
          </span>
          <button
            type="button"
            onClick={handleCopyRef}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FAF9F6] border border-[#E2DDD2] hover:border-[#1D1D1D] font-mono font-semibold text-[#1D1D1D] transition-colors"
          >
            <span>{refCode}</span>
            {copied ? (
              <Check className="w-3.5 h-3.5 text-emerald-600" />
            ) : (
              <Copy className="w-3.5 h-3.5 text-[#5C6963]" />
            )}
          </button>
          <span className="text-[#5C6963] hidden sm:inline">
            {issuedLabel}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadSchedule}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#D8D3C8] bg-white hover:border-[#1D1D1D] text-xs font-bold text-[#1D1D1D] transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download schedule</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#1D1D1D] hover:bg-[#333333] text-xs font-bold text-white transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print certificate</span>
          </button>
          <button
            type="button"
            onClick={handleStartOver}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#D8D3C8] bg-[#FAF9F6] hover:border-[#1D1D1D] text-xs font-semibold text-[#1D1D1D] transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>New quote</span>
          </button>
        </div>
      </div>

      {/* Hero Confirmation Card */}
      <div className="bg-[#1D1D1D] text-white rounded-3xl p-6 sm:p-8 shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-8 space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-widest text-[#FF5C00]">
            Policy Bound &amp; Confirmed
          </p>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-[-0.03em] leading-[1.1]">
            You&apos;re covered, {businessName}.
          </h1>
          <p className="text-sm text-white/80 leading-relaxed">
            First payment of{" "}
            <span className="text-white font-bold tabular-nums">£{agreedPrice}</span>{" "}
            settled. Certificate schedule prepared for{" "}
            <span className="text-white font-semibold">{recipientEmail}</span>.
          </p>
        </div>

        <div className="lg:col-span-4 rounded-2xl bg-white/8 border border-white/12 p-4 space-y-2">
          <div className="flex items-center justify-between text-xs text-white/70">
            <span>Cover term</span>
            <FileCheck2 className="w-4 h-4 text-[#FF5C00]" />
          </div>
          <p className="text-sm font-bold text-white leading-snug">
            {startLabel} – {endLabel}
          </p>
          <p className="text-xs text-white/70 tabular-nums">
            Quote {quoteId || "QTE-WB-2026"} · {employeeCount} employees
          </p>
        </div>
      </div>

      {/* Main Certificate & Receipt Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Certificate of Insurance */}
        <section className="lg:col-span-7 bg-white rounded-3xl border border-[#E2DDD2] overflow-hidden shadow-xs">
          <div className="px-6 py-4 bg-[#FAF9F6] border-b border-[#ECE8DF] flex items-center justify-between gap-4">
            <BrandLogo showTagline />
            <div className="text-right">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#FF5C00]">
                Certificate of Insurance
              </p>
              <p className="text-xs font-mono font-bold text-[#1D1D1D] mt-0.5">
                {refCode}
              </p>
            </div>
          </div>

          <div className="p-6 space-y-6">
            {/* Insured Entity Block */}
            <div className="flex items-start gap-3 pb-5 border-b border-[#F1EDE4]">
              <span className="w-9 h-9 rounded-xl bg-[#FAF9F6] border border-[#E2DDD2] flex items-center justify-center shrink-0 mt-0.5">
                <Building2 className="w-4 h-4 text-[#1D1D1D]" />
              </span>
              <div className="space-y-1">
                <p className="text-xs font-medium text-[#5C6963]">Insured business</p>
                <p className="text-base font-extrabold text-[#1D1D1D]">
                  {businessName}
                </p>
                <p className="text-xs text-[#5C6963]">
                  {answers.businessActivity ||
                    "Retail bakery selling bread, cakes and pastries"}
                </p>
                <p className="text-xs text-[#5C6963]">
                  {answers.businessAddress || "24 Willow Lane, Bristol, BS1 4QA"}
                </p>
              </div>
            </div>

            {/* Key Facts */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="p-3.5 rounded-xl bg-[#FAF9F6] border border-[#ECE8DF] flex items-start gap-2.5">
                <Calendar className="w-4 h-4 text-[#1D1D1D] shrink-0 mt-0.5" />
                <div>
                  <p className="text-[11px] font-medium text-[#5C6963]">Cover period</p>
                  <p className="font-bold text-[#1D1D1D] text-xs mt-0.5">
                    {startLabel} to {endLabel}
                  </p>
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-[#FAF9F6] border border-[#ECE8DF] flex items-start gap-2.5">
                <Users className="w-4 h-4 text-[#1D1D1D] shrink-0 mt-0.5" />
                <div>
                  <p className="text-[11px] font-medium text-[#5C6963]">Team covered</p>
                  <p className="font-bold text-[#1D1D1D] text-xs mt-0.5 tabular-nums">
                    {employeeCount} {employeeCount === 1 ? "employee" : "employees"}
                  </p>
                </div>
              </div>
            </div>

            {/* Agreed Cover Matrix */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#1D1D1D]">
                <ShieldCheck className="w-4 h-4 text-[#FF5C00]" />
                <span>Agreed Cover</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-sm">
                <div className="p-4 rounded-2xl border border-[#E2DDD2] bg-white space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#5C6963]">
                      Public Liability
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[10px] font-bold text-emerald-800">
                      {answers.coverPublicLiability ? "Active" : "Excluded"}
                    </span>
                  </div>
                  <p className="font-extrabold text-[#1D1D1D] tabular-nums">
                    {answers.coverPublicLiability ? formattedPlLimit : "Not included"}
                  </p>
                </div>

                <div className="p-4 rounded-2xl border border-[#E2DDD2] bg-white space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#5C6963]">
                      Business Equipment
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[10px] font-bold text-emerald-800">
                      {answers.coverBusinessEquipment ? "Active" : "Excluded"}
                    </span>
                  </div>
                  <p className="font-extrabold text-[#1D1D1D] tabular-nums">
                    {answers.coverBusinessEquipment ? formattedEquipment : "Not included"}
                  </p>
                  {answers.coverBusinessEquipment && (
                    <p className="text-xs text-[#5C6963]">
                      Excess: {COVER_DETAILS.equipmentExcess}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#FFF9F5] border border-[#FFD6BC] text-xs text-[#1D1D1D]">
                <Info className="w-4 h-4 text-[#FF5C00] shrink-0 mt-0.5" />
                <span>
                  <strong className="font-bold">Exclusion:</strong> {COVER_DETAILS.exclusion} is not covered under this schedule.
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Right: Payment Receipt & Billing Cadence */}
        <aside className="lg:col-span-5 bg-white rounded-3xl border border-[#E2DDD2] overflow-hidden shadow-xs">
          <div className="px-6 py-4 bg-[#FAF9F6] border-b border-[#ECE8DF] flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#1D1D1D]">
              <Receipt className="w-4 h-4 text-[#1D1D1D]" />
              <span>Payment Receipt</span>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-[#1D1D1D] text-white text-[10px] font-bold uppercase tracking-wider">
              Paid · Demo
            </span>
          </div>

          <div className="p-6 space-y-4 text-sm">
            <dl className="divide-y divide-[#F1EDE4]">
              <div className="py-3 flex justify-between gap-2">
                <dt className="text-[#5C6963]">Amount paid today</dt>
                <dd className="font-extrabold text-[#1D1D1D] tabular-nums">
                  £{agreedPrice}.00
                </dd>
              </div>
              <div className="py-3 flex justify-between gap-2">
                <dt className="text-[#5C6963]">Instalment fees</dt>
                <dd className="font-semibold text-emerald-700 tabular-nums">£0.00</dd>
              </div>
              <div className="py-3 flex justify-between gap-2 items-baseline">
                <dt className="text-[#5C6963]">Agreed schedule</dt>
                <dd className="text-right tabular-nums">
                  <span className="font-bold text-[#1D1D1D] block">
                    12 monthly payments of £{agreedPrice}
                  </span>
                  <span className="text-xs text-[#5C6963] block">
                    £{annualTotal.toLocaleString("en-GB")} annual total
                  </span>
                </dd>
              </div>
              <div className="py-3 flex justify-between gap-2">
                <dt className="text-[#5C6963]">Issued</dt>
                <dd className="font-semibold text-[#1D1D1D] text-right">
                  {issuedLabel}
                </dd>
              </div>
            </dl>

            <div className="p-3.5 rounded-xl bg-[#FAF9F6] border border-[#ECE8DF] text-xs text-[#5C6963] leading-relaxed">
              Simulated policy issuance for demonstration purposes. No real underwriting obligation or financial charge applies.
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function PolicyConfirmationPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-4xl mx-auto py-12 text-center text-sm text-[#5C6963]">
          Loading your active policy...
        </div>
      }
    >
      <PolicyConfirmationContent />
    </Suspense>
  );
}