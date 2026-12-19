"use client";

import React, { useState } from "react";
import {
  ArrowLeft,
  AlertCircle,
  Search,
  MapPin,
  ShieldCheck,
  Pencil,
  ChevronRight,
} from "lucide-react";
import { useHearthStore } from "@/lib/store";
import { step2Schema } from "@/lib/schema";
import { WILLOW_BAKERY_FIXTURE } from "@/lib/fixtures";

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
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [verifiedMatch, setVerifiedMatch] = useState(
    answers.businessName === WILLOW_BAKERY_FIXTURE.businessName &&
      answers.businessAddress === WILLOW_BAKERY_FIXTURE.businessAddress
  );

  const clearFieldError = (field: keyof FieldErrors) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSelectWillowMatch = () => {
    updateAnswers({
      businessName: WILLOW_BAKERY_FIXTURE.businessName,
      businessAddress: WILLOW_BAKERY_FIXTURE.businessAddress,
      premises: WILLOW_BAKERY_FIXTURE.premises,
    });
    setVerifiedMatch(true);
    setShowSuggestions(false);
    setErrors({});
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
  const queryMatchesWillow =
    answers.businessName.trim().length >= 2 &&
    "willow bakery".includes(answers.businessName.trim().toLowerCase());

  return (
    <form onSubmit={handleContinue} noValidate className="space-y-7">
      {/* Header with ERGO NEXT-style back arrow */}
      <div className="space-y-2">
        <button
          type="button"
          onClick={() => setCurrentStep(1)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5C6963] hover:text-[#11382C] transition-colors mb-1"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to business activity</span>
        </button>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-[-0.025em] text-[#11382C]">
          Now, let&apos;s find your business.
        </h1>
        <p className="text-sm text-[#5C6963]">
          Search by trading name or enter your details manually. We&apos;ll reuse these across your quote and policy.
        </p>
      </div>

      {/* Business Name Search Combobox */}
      <div className="space-y-1.5 relative">
        <label htmlFor="businessName" className="block text-sm font-medium text-[#16221D]">
          Business name
        </label>
        <div className="relative">
          <Search className="w-4 h-4 text-[#5C6963] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id="businessName"
            type="text"
            value={answers.businessName}
            onFocus={() => setShowSuggestions(true)}
            onChange={(e) => {
              updateAnswers({ businessName: e.target.value });
              setVerifiedMatch(false);
              setShowSuggestions(true);
              clearFieldError("businessName");
            }}
            placeholder="Search your business name"
            aria-invalid={!!errors.businessName}
            className={`w-full pl-11 pr-4 py-3.5 rounded-xl bg-white border text-sm text-[#16221D] placeholder:text-[#8E9994] shadow-2xs focus:outline-none focus:ring-2 focus:ring-[#11382C]/15 ${
              errors.businessName
                ? "border-rose-500"
                : "border-[#D5CFC2] focus:border-[#11382C]"
            }`}
          />
        </div>
        {errors.businessName && (
          <p role="alert" className="text-xs font-medium text-rose-600">
            {errors.businessName}
          </p>
        )}

        {/* Autocomplete Dropdown (with Manual Escape Hatch) */}
        {showSuggestions && queryMatchesWillow && !verifiedMatch && (
          <div className="absolute z-20 left-0 right-0 mt-1.5 bg-white rounded-2xl border border-[#DDD7CB] shadow-xl overflow-hidden divide-y divide-[#F1EDE4]">
            <button
              type="button"
              onClick={() => setShowSuggestions(false)}
              className="w-full flex items-center gap-2.5 px-4 py-3 text-left text-xs text-[#5C6963] hover:bg-[#FAF8F4]"
            >
              <Pencil className="w-3.5 h-3.5 shrink-0" />
              <span>
                <strong className="text-[#16221D]">{answers.businessName}</strong> — Enter address manually
              </span>
            </button>
            <button
              type="button"
              onClick={handleSelectWillowMatch}
              className="w-full flex items-center justify-between gap-3 px-4 py-3.5 text-left hover:bg-[#FAF8F4] transition-colors"
            >
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#D96B27] shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-[#11382C]">
                    {WILLOW_BAKERY_FIXTURE.businessName}
                  </p>
                  <p className="text-xs text-[#5C6963]">
                    {WILLOW_BAKERY_FIXTURE.businessAddress}
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[#5C6963] shrink-0" />
            </button>
          </div>
        )}
      </div>

      {/* "We found it!" Custom SVG Map Confirmation Card */}
      {verifiedMatch && (
        <div className="rounded-2xl bg-white border border-[#DDD7CB] shadow-sm overflow-hidden">
          <div className="relative h-32 bg-[#ECE8DF] overflow-hidden">
            {/* Minimal custom Bristol street grid SVG */}
            <svg
              viewBox="0 0 600 160"
              className="w-full h-full object-cover"
              aria-hidden="true"
            >
              <rect width="600" height="160" fill="#F2EFE8" />
              <path d="M0 40 L600 40 M0 110 L600 110" stroke="#FFFFFF" strokeWidth="10" />
              <path d="M140 0 L140 160 M320 0 L320 160 M470 0 L470 160" stroke="#FFFFFF" strokeWidth="8" />
              <path d="M210 0 L260 160" stroke="#E5DFD2" strokeWidth="14" />
              <rect x="160" y="54" width="44" height="42" rx="4" fill="#E5DFD2" />
              <rect x="340" y="54" width="60" height="42" rx="4" fill="#E5DFD2" />
              <rect x="490" y="54" width="52" height="42" rx="4" fill="#E5DFD2" />
              <circle cx="320" cy="76" r="22" fill="#11382C" fillOpacity="0.12" />
              <circle cx="320" cy="76" r="7" fill="#D96B27" stroke="#FFFFFF" strokeWidth="2.5" />
            </svg>
            <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/95 border border-[#E6E1D6] text-[11px] font-semibold text-[#11382C] shadow-xs">
              We found your shop
            </div>
          </div>
          <div className="p-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-[#11382C]">
                {answers.businessName}
              </p>
              <p className="text-xs text-[#5C6963]">{answers.businessAddress}</p>
            </div>
            <div className="hidden sm:flex items-center gap-1.5 text-xs text-[#11382C] font-medium">
              <ShieldCheck className="w-4 h-4 text-[#11382C]" />
              <span>Bristol, UK verified</span>
            </div>
          </div>
        </div>
      )}

      {/* Premises & Address */}
      <div className="space-y-4">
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
            className={`w-full px-4 py-3 rounded-xl bg-white border text-sm text-[#16221D] placeholder:text-[#8E9994] focus:outline-none focus:ring-2 focus:ring-[#11382C]/15 ${
              errors.premises
                ? "border-rose-500"
                : "border-[#D5CFC2] focus:border-[#11382C]"
            }`}
          />
          {errors.premises && (
            <p role="alert" className="text-xs font-medium text-rose-600">
              {errors.premises}
            </p>
          )}
        </div>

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
            className={`w-full px-4 py-3 rounded-xl bg-white border text-sm text-[#16221D] placeholder:text-[#8E9994] focus:outline-none focus:ring-2 focus:ring-[#11382C]/15 ${
              errors.businessAddress
                ? "border-rose-500"
                : "border-[#D5CFC2] focus:border-[#11382C]"
            }`}
          />
          {errors.businessAddress && (
            <p role="alert" className="text-xs font-medium text-rose-600">
              {errors.businessAddress}
            </p>
          )}
        </div>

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
              className={`w-full px-4 py-3 rounded-xl bg-white border text-sm text-[#16221D] placeholder:text-[#8E9994] focus:outline-none focus:ring-2 focus:ring-[#11382C]/15 ${
                errors.contactName
                  ? "border-rose-500"
                  : "border-[#D5CFC2] focus:border-[#11382C]"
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
              className={`w-full px-4 py-3 rounded-xl bg-white border text-sm text-[#16221D] placeholder:text-[#8E9994] focus:outline-none focus:ring-2 focus:ring-[#11382C]/15 ${
                errors.contactEmail
                  ? "border-rose-500"
                  : "border-[#D5CFC2] focus:border-[#11382C]"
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

      <div className="pt-2 flex items-center justify-end">
        <button
          type="submit"
          className="w-full sm:w-auto px-9 py-3.5 rounded-full bg-[#D96B27] hover:bg-[#BE591B] text-white text-sm font-semibold shadow-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#11382C] focus-visible:ring-offset-2"
        >
          Continue
        </button>
      </div>
    </form>
  );
}