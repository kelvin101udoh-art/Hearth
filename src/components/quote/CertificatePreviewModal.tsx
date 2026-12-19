"use client";

import React from "react";
import { X, ShieldCheck } from "lucide-react";
import { BrandLogo } from "@/components/layout/BrandLogo";
import { useHearthStore } from "@/lib/store";
import { COVER_DETAILS } from "@/lib/fixtures";

interface CertificatePreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CertificatePreviewModal({
  isOpen,
  onClose,
}: CertificatePreviewModalProps) {
  const answers = useHearthStore((s) => s.answers);
  const monthlyPrice = useHearthStore((s) => s.monthlyPrice);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#16221D]/65 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cert-preview-title"
    >
      <div className="w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-[#E6E1D6] overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 bg-[#1D1D1D] text-white">
          <div className="flex items-center gap-3">
            <BrandLogo variant="light" />
            <span className="px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider rounded-full bg-white/15 text-white">
              Draft Preview
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors"
            aria-label="Close preview"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          <div className="flex items-start justify-between gap-4 border-b border-[#E6E1D6] pb-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#FF5C00]">
                Certificate of Business Insurance
              </p>
              <h2
                id="cert-preview-title"
                className="text-2xl font-semibold text-[#1D1D1D] mt-1"
              >
                {answers.businessName || "Willow Bakery"}
              </h2>
              <p className="text-sm text-[#5C6963] mt-0.5">
                {answers.businessAddress || "24 Willow Lane, Bristol, BS1 4QA"}
              </p>
            </div>
            <ShieldCheck className="w-8 h-8 text-[#1D1D1D] shrink-0" />
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-xs text-[#5C6963]">Policy period</dt>
              <dd className="font-medium text-[#16221D] mt-0.5">
                {COVER_DETAILS.startDateLabel} – {COVER_DETAILS.endDateLabel}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#5C6963]">Employees covered</dt>
              <dd className="font-medium text-[#16221D] mt-0.5 tabular-nums">
                {answers.employees ?? 2} employees
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#5C6963]">Public Liability</dt>
              <dd className="font-medium text-[#16221D] mt-0.5">
                {COVER_DETAILS.publicLiabilityLimit}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#5C6963]">Business Equipment</dt>
              <dd className="font-medium text-[#16221D] mt-0.5">
                {COVER_DETAILS.businessEquipmentLimit} ({COVER_DETAILS.equipmentExcess})
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#5C6963]">Key exclusion</dt>
              <dd className="font-medium text-[#FF5C00] mt-0.5">
                {COVER_DETAILS.exclusion}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#5C6963]">Quoted premium</dt>
              <dd className="font-semibold text-[#1D1D1D] mt-0.5 tabular-nums">
                £{monthlyPrice ?? 65}/month
              </dd>
            </div>
          </dl>

          <p className="text-xs text-[#5C6963] bg-[#FAF8F4] border border-[#E6E1D6] rounded-xl p-3.5">
            This is a preview of your schedule. Your active policy reference ({COVER_DETAILS.policyReference}) and final certificate are issued immediately after demo checkout.
          </p>
        </div>

        <div className="px-6 py-4 bg-[#FAF8F4] border-t border-[#E6E1D6] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-[#1D1D1D] hover:bg-[#111111] text-white text-sm font-semibold transition-colors"
          >
            Back to quote
          </button>
        </div>
      </div>
    </div>
  );
}