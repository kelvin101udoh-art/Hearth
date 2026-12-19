"use client";

import React, { useState } from "react";
import { ArrowLeft, ArrowRight, AlertCircle, Building2, Pencil } from "lucide-react";
import { useHearthStore } from "@/lib/store";
import { step2Schema } from "@/lib/schema";

type FieldErrors = Partial<
  Record<
    "businessName" | "premises" | "businessAddress" | "contactName" | "contactEmail",
    string
  >
>;

export function Step2Details() {
  const answers = useHearthStore((s) => s.answers);
  const updateAnswers = useHearthStore((s) => s.updateAnswers);
  const setCurrentStep = useHearthStore((s) => s.setCurrentStep);

  const [errors, setErrors] = useState<FieldErrors>({});

  const clearFieldError = (field: keyof FieldErrors) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleContinue = (e: React.FormEvent) => {
    e.preventDefault();
    const result = step2Schema.safeParse({
      businessName: answers.businessName,
      premises: answers.premises,
      businessAddress: answers.businessAddress,
      contactName: answers.contactName,
      contactEmail: answers.contactEmail,
    });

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
    setCurrentStep(3);
  };

  const hasErrors = Object.values(errors).some(Boolean);

  return (
    <form onSubmit={handleContinue} noValidate className="space-y-6">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#D96B27]">
          <Building2 className="w-3.5 h-3.5" />
          <span>Step 2 of 5 · Business &amp; Contact Details</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#11382C]">
          Tell us about your business
        </h1>
        <p className="text-sm text-[#5C6963]">
          We&apos;ll reuse these details across your quote, policy schedule, and receipt.
        </p>
      </div>

      {/* Carried-over Activity Context Chip */}
      <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[#FAF8F4] border border-[#E6E1D6] text-xs">
        <div className="min-w-0">
          <span className="text-[#5C6963] block">Selected trade</span>
          <span className="font-medium text-[#16221D] truncate block">
            {answers.businessActivity || "Not set"}
          </span>
        </div>
        <button
          type="button"
          onClick={() => setCurrentStep(1)}
          className="inline-flex items-center gap-1 text-[#11382C] font-semibold hover:underline shrink-0"
        >
          <Pencil className="w-3 h-3" />
          <span>Change</span>
        </button>
      </div>

      <div className="space-y-5">
        {/* Business Name */}
        <div className="space-y-1.5">
          <label htmlFor="businessName" className="block text-sm font-medium text-[#16221D]">
            Business name
          </label>
          <input
            id="businessName"
            type="text"
            value={answers.businessName}
            onChange={(e) => {
              updateAnswers({ businessName: e.target.value });
              clearFieldError("businessName");
            }}
            placeholder="e.g. Willow Bakery"
            aria-invalid={!!errors.businessName}
            className={`w-full px-3.5 py-2.5 rounded-xl bg-white border text-sm text-[#16221D] placeholder:text-[#8E9994] focus:outline-none focus:ring-2 focus:ring-[#11382C]/20 ${
              errors.businessName
                ? "border-rose-500"
                : "border-[#D9D3C7] focus:border-[#11382C]"
            }`}
          />
          {errors.businessName && (
            <p role="alert" className="text-xs font-medium text-rose-600">
              {errors.businessName}
            </p>
          )}
        </div>

        {/* Premises */}
        <div className="space-y-1.5">
          <label htmlFor="premises" className="block text-sm font-medium text-[#16221D]">
            Premises setup
          </label>
          <input
            id="premises"
            type="text"
            value={answers.premises}
            onChange={(e) => {
              updateAnswers({ premises: e.target.value });
              clearFieldError("premises");
            }}
            placeholder="e.g. One leased shop with equipment kept on site"
            aria-invalid={!!errors.premises}
            className={`w-full px-3.5 py-2.5 rounded-xl bg-white border text-sm text-[#16221D] placeholder:text-[#8E9994] focus:outline-none focus:ring-2 focus:ring-[#11382C]/20 ${
              errors.premises
                ? "border-rose-500"
                : "border-[#D9D3C7] focus:border-[#11382C]"
            }`}
          />
          {errors.premises && (
            <p role="alert" className="text-xs font-medium text-rose-600">
              {errors.premises}
            </p>
          )}
        </div>

        {/* Business Address */}
        <div className="space-y-1.5">
          <label htmlFor="businessAddress" className="block text-sm font-medium text-[#16221D]">
            Business address
          </label>
          <input
            id="businessAddress"
            type="text"
            value={answers.businessAddress}
            onChange={(e) => {
              updateAnswers({ businessAddress: e.target.value });
              clearFieldError("businessAddress");
            }}
            placeholder="e.g. 24 Willow Lane, Bristol, BS1 4QA"
            aria-invalid={!!errors.businessAddress}
            className={`w-full px-3.5 py-2.5 rounded-xl bg-white border text-sm text-[#16221D] placeholder:text-[#8E9994] focus:outline-none focus:ring-2 focus:ring-[#11382C]/20 ${
              errors.businessAddress
                ? "border-rose-500"
                : "border-[#D9D3C7] focus:border-[#11382C]"
            }`}
          />
          {errors.businessAddress && (
            <p role="alert" className="text-xs font-medium text-rose-600">
              {errors.businessAddress}
            </p>
          )}
        </div>

        {/* Contact Name & Email */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label htmlFor="contactName" className="block text-sm font-medium text-[#16221D]">
              Your full name
            </label>
            <input
              id="contactName"
              type="text"
              value={answers.contactName}
              onChange={(e) => {
                updateAnswers({ contactName: e.target.value });
                clearFieldError("contactName");
              }}
              placeholder="e.g. Alex Morgan"
              aria-invalid={!!errors.contactName}
              className={`w-full px-3.5 py-2.5 rounded-xl bg-white border text-sm text-[#16221D] placeholder:text-[#8E9994] focus:outline-none focus:ring-2 focus:ring-[#11382C]/20 ${
                errors.contactName
                  ? "border-rose-500"
                  : "border-[#D9D3C7] focus:border-[#11382C]"
              }`}
            />
            {errors.contactName && (
              <p role="alert" className="text-xs font-medium text-rose-600">
                {errors.contactName}
              </p>
            )}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="contactEmail" className="block text-sm font-medium text-[#16221D]">
              Email for quote &amp; documents
            </label>
            <input
              id="contactEmail"
              type="email"
              value={answers.contactEmail}
              onChange={(e) => {
                updateAnswers({ contactEmail: e.target.value });
                clearFieldError("contactEmail");
              }}
              placeholder="e.g. alex@willowbakery.example"
              aria-invalid={!!errors.contactEmail}
              className={`w-full px-3.5 py-2.5 rounded-xl bg-white border text-sm text-[#16221D] placeholder:text-[#8E9994] focus:outline-none focus:ring-2 focus:ring-[#11382C]/20 ${
                errors.contactEmail
                  ? "border-rose-500"
                  : "border-[#D9D3C7] focus:border-[#11382C]"
              }`}
            />
            {errors.contactEmail && (
              <p role="alert" className="text-xs font-medium text-rose-600">
                {errors.contactEmail}
              </p>
            )}
          </div>
        </div>
      </div>

      {hasErrors && (
        <div
          role="alert"
          className="flex items-center gap-2 px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>Please complete the highlighted fields to continue.</span>
        </div>
      )}

      <div className="pt-2 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => setCurrentStep(1)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#D9D3C7] bg-white hover:bg-[#FAF8F4] text-sm font-medium text-[#16221D] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back</span>
        </button>

        <button
          type="submit"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#11382C] hover:bg-[#0B261E] text-white text-sm font-semibold shadow-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#11382C] focus-visible:ring-offset-2"
        >
          <span>Continue</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </form>
  );
}