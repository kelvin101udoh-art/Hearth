"use client";

import React, { useEffect } from "react";
import { X, ShieldCheck } from "lucide-react";
import { useHearthStore } from "@/lib/store";
import { COVER_DETAILS } from "@/lib/fixtures";
import { BrandLogo } from "@/components/layout/BrandLogo";

interface CertificatePreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
}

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

function getPolicyPeriod(iso: string | undefined): string {
  const start = parseIsoDate(iso);
  if (!start) {
    return `${COVER_DETAILS.startDateLabel} – ${COVER_DETAILS.endDateLabel}`;
  }
  const end = new Date(start.getFullYear() + 1, start.getMonth(), start.getDate() - 1);
  return `${formatLongUkDate(start)} – ${formatLongUkDate(end)}`;
}

function formatGbp(raw: string | undefined, fallback: number): string {
  const numeric = Number((raw || "").replace(/[,£\s]/g, "").trim());
  const value = Number.isFinite(numeric) && numeric > 0 ? numeric : fallback;
  return `£${value.toLocaleString("en-GB")}`;
}

export function CertificatePreviewModal({
  isOpen,
  onClose,
}: CertificatePreviewModalProps) {
  const answers = useHearthStore((s) => s.answers);
  const monthlyPrice = useHearthStore((s) => s.monthlyPrice);
  const quoteId = useHearthStore((s) => s.quoteId);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const policyPeriod = getPolicyPeriod(answers.coverStartDate);
  const employeeCount = answers.employees ?? 2;
  const plLimitNumeric = Number(answers.publicLiabilityLimit || "1000000");
  const formattedPlLimit = `Up to £${plLimitNumeric.toLocaleString("en-GB")}`;
  const formattedEquipment = formatGbp(answers.equipmentCoverAmount, 15000);
  const currentPrice = monthlyPrice ?? 65;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Certificate of Business Insurance preview"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-3xl bg-white shadow-2xl overflow-hidden border border-[#E2DDD2]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Dark Header */}
        <div className="bg-[#1D1D1D] text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BrandLogo variant="light" />
            <span className="px-2.5 py-0.5 rounded-full bg-white/15 text-[10px] font-bold uppercase tracking-wider text-white/90">
              Draft Preview
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close certificate preview"
            className="w-8 h-8 rounded-full flex items-center justify-center text-white/75 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Certificate Body */}
        <div className="p-6 sm:p-7 space-y-6">
          <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#EFECE4]">
            <div className="space-y-1">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#FF5C00]">
                Certificate of Business Insurance
              </p>
              <h2 className="text-2xl font-extrabold tracking-[-0.02em] text-[#1D1D1D]">
                {answers.businessName || "Willow Bakery"}
              </h2>
              <p className="text-sm text-[#5C6963]">
                {answers.businessAddress}
              </p>
            </div>
            <ShieldCheck className="w-7 h-7 text-[#1D1D1D] shrink-0 mt-1" />
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-5 text-sm">
            <div className="space-y-0.5">
              <dt className="text-xs font-medium text-[#5C6963]">Policy period</dt>
              <dd className="font-semibold text-[#1D1D1D]">{policyPeriod}</dd>
            </div>

            <div className="space-y-0.5">
              <dt className="text-xs font-medium text-[#5C6963]">Employees covered</dt>
              <dd className="font-semibold text-[#1D1D1D] tabular-nums">
                {employeeCount} {employeeCount === 1 ? "employee" : "employees"}
              </dd>
            </div>

            <div className="space-y-0.5">
              <dt className="text-xs font-medium text-[#5C6963]">Public Liability</dt>
              <dd className="font-semibold text-[#1D1D1D] tabular-nums">
                {answers.coverPublicLiability ? formattedPlLimit : "Not included"}
              </dd>
            </div>

            <div className="space-y-0.5">
              <dt className="text-xs font-medium text-[#5C6963]">Business Equipment</dt>
              <dd className="font-semibold text-[#1D1D1D] tabular-nums">
                {answers.coverBusinessEquipment
                  ? `${formattedEquipment} (${COVER_DETAILS.equipmentExcess})`
                  : "Not included"}
              </dd>
            </div>

            <div className="space-y-0.5">
              <dt className="text-xs font-medium text-[#5C6963]">Key exclusion</dt>
              <dd className="font-semibold text-[#FF5C00]">
                {COVER_DETAILS.exclusion}
              </dd>
            </div>

            <div className="space-y-0.5">
              <dt className="text-xs font-medium text-[#5C6963]">Quoted premium</dt>
              <dd className="font-bold text-[#1D1D1D] tabular-nums">
                £{currentPrice}/month
              </dd>
            </div>
          </dl>

          <div className="p-4 rounded-xl bg-[#FAF8F4] border border-[#E6E1D6] text-xs text-[#5C6963] leading-relaxed">
            This is a draft preview for quote{" "}
            <span className="font-semibold text-[#1D1D1D]">
              {quoteId || "QTE-WB-2026"}
            </span>
            . Your active policy reference and final certificate are issued immediately upon completing checkout.
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2.5 rounded-xl bg-[#1D1D1D] hover:bg-[#333333] text-white text-sm font-bold transition-colors"
            >
              Back to quote
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}