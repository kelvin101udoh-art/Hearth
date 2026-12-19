"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Search,
  MapPin,
  ShieldCheck,
  Pencil,
  ChevronRight,
  Building2,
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

interface BusinessDirectoryEntry {
  id: string;
  businessName: string;
  businessAddress: string;
  premises: string;
  city: string;
}

const UK_BUSINESS_DIRECTORY: BusinessDirectoryEntry[] = [
  {
    id: "willow-bakery",
    businessName: WILLOW_BAKERY_FIXTURE.businessName,
    businessAddress: WILLOW_BAKERY_FIXTURE.businessAddress,
    premises: WILLOW_BAKERY_FIXTURE.premises,
    city: "Bristol, UK",
  },
  {
    id: "hart-flour",
    businessName: "Hart & Flour Bakehouse",
    businessAddress: "18 North Street, Bedminster, Bristol, BS3 1HW",
    premises: "One leased bakery with ovens and counter display on site",
    city: "Bristol, UK",
  },
  {
    id: "clifton-roastery",
    businessName: "Clifton Corner Coffee & Cakes",
    businessAddress: "42 Regent Street, Clifton, Bristol, BS8 4HG",
    premises: "Leased café unit with indoor seating and espresso machinery",
    city: "Bristol, UK",
  },
  {
    id: "meadow-patisserie",
    businessName: "Meadow Patisserie Ltd",
    businessAddress: "9 Gloucester Road, Bishopston, Bristol, BS7 8AA",
    premises: "High-street patisserie with cold storage and kitchen equipment",
    city: "Bristol, UK",
  },
  {
    id: "oakwood-deli",
    businessName: "Oakwood Artisan Deli",
    businessAddress: "105 Whiteladies Road, Bristol, BS8 2PB",
    premises: "Leased retail shop with chilled counters and prep kitchen",
    city: "Bristol, UK",
  },
];

const UK_ADDRESS_SUGGESTIONS: string[] = [
  WILLOW_BAKERY_FIXTURE.businessAddress,
  "24 Park Street, Bristol, BS1 5JA",
  "24 King Street, Bristol, BS1 4EF",
  "18 North Street, Bedminster, Bristol, BS3 1HW",
  "42 Regent Street, Clifton, Bristol, BS8 4HG",
  "9 Gloucester Road, Bishopston, Bristol, BS7 8AA",
  "105 Whiteladies Road, Bristol, BS8 2PB",
];

function HighlightMatch({ text, query }: { text: string; query: string }) {
  const trimmed = query.trim();
  if (!trimmed) return <>{text}</>;
  const idx = text.toLowerCase().indexOf(trimmed.toLowerCase());
  if (idx === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, idx)}
      <strong className="font-bold text-[#1D1D1D]">
        {text.slice(idx, idx + trimmed.length)}
      </strong>
      {text.slice(idx + trimmed.length)}
    </>
  );
}

export function Step2Details() {
  const answers = useHearthStore((s) => s.answers);
  const updateAnswers = useHearthStore((s) => s.updateAnswers);
  const setCurrentStep = useHearthStore((s) => s.setCurrentStep);

  const [subStep, setSubStep] = useState<"business" | "contact">("business");
  const nameBoxRef = useRef<HTMLDivElement>(null);
  const addressBoxRef = useRef<HTMLDivElement>(null);

  const [errors, setErrors] = useState<FieldErrors>({});
  const [showNameSuggestions, setShowNameSuggestions] = useState(false);
  const [showAddressSuggestions, setShowAddressSuggestions] = useState(false);

  const [verifiedEntry, setVerifiedEntry] = useState<BusinessDirectoryEntry | null>(
    () =>
      UK_BUSINESS_DIRECTORY.find(
        (b) =>
          b.businessName === answers.businessName &&
          b.businessAddress === answers.businessAddress
      ) ?? null
  );

  useEffect(() => {
    const handlePointerDown = (e: MouseEvent) => {
      if (nameBoxRef.current && !nameBoxRef.current.contains(e.target as Node)) {
        setShowNameSuggestions(false);
      }
      if (addressBoxRef.current && !addressBoxRef.current.contains(e.target as Node)) {
        setShowAddressSuggestions(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setShowNameSuggestions(false);
        setShowAddressSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const clearFieldError = (field: keyof FieldErrors) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSelectDirectoryMatch = (entry: BusinessDirectoryEntry) => {
    updateAnswers({
      businessName: entry.businessName,
      businessAddress: entry.businessAddress,
      premises: entry.premises,
    });
    setVerifiedEntry(entry);
    setShowNameSuggestions(false);
    setErrors((prev) => ({
      ...prev,
      businessName: undefined,
      businessAddress: undefined,
      premises: undefined,
    }));
  };

  const handleBusinessContinue = (e: React.FormEvent) => {
    e.preventDefault();
    const businessCheck = step2Schema
      .pick({ businessName: true, premises: true, businessAddress: true })
      .safeParse({
        businessName: answers.businessName,
        premises: answers.premises,
        businessAddress: answers.businessAddress,
      });

    if (!businessCheck.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of businessCheck.error.issues) {
        const key = issue.path[0] as keyof FieldErrors;
        if (key && !nextErrors[key]) nextErrors[key] = issue.message;
      }
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubStep("contact");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleContactContinue = (e: React.FormEvent) => {
    e.preventDefault();
    const contactCheck = step2Schema
      .pick({ contactName: true, contactEmail: true })
      .safeParse({
        contactName: answers.contactName,
        contactEmail: answers.contactEmail,
      });

    if (!contactCheck.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of contactCheck.error.issues) {
        const key = issue.path[0] as keyof FieldErrors;
        if (key && !nextErrors[key]) nextErrors[key] = issue.message;
      }
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setCurrentStep(3);
  };

  const nameQuery = answers.businessName.trim().toLowerCase();
  const filteredBusinesses = nameQuery
    ? UK_BUSINESS_DIRECTORY.filter(
        (b) =>
          b.businessName.toLowerCase().includes(nameQuery) ||
          b.businessAddress.toLowerCase().includes(nameQuery)
      )
    : UK_BUSINESS_DIRECTORY;

  const addressQuery = answers.businessAddress.trim().toLowerCase();
  const filteredAddresses = addressQuery
    ? UK_ADDRESS_SUGGESTIONS.filter((a) => a.toLowerCase().includes(addressQuery))
    : UK_ADDRESS_SUGGESTIONS;

  const hasErrors = Object.values(errors).some(Boolean);

  // Sub-step 2b: Tell us about you
  if (subStep === "contact") {
    return (
      <form onSubmit={handleContactContinue} noValidate className="space-y-6">
        <div className="relative space-y-2">
          <button
            type="button"
            onClick={() => {
              setErrors({});
              setSubStep("business");
            }}
            aria-label="Back to business details"
            className="mb-2 md:mb-0 md:absolute md:-left-16 md:top-1 inline-flex items-center justify-center w-12 h-11 rounded-full text-[#1D1D1D] hover:bg-black/5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D1D1D]"
          >
            <svg width="34" height="24" viewBox="0 0 34 24" fill="none" aria-hidden="true">
              <path
                d="M32 12H3M3 12L11.5 3.5M3 12L11.5 20.5"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          <h1 className="text-3xl sm:text-[40px] font-extrabold tracking-[-0.03em] text-[#1D1D1D] leading-[1.1]">
            Tell us about you.
          </h1>
          <p className="text-base sm:text-lg font-medium text-[#5C6963]">
            We&apos;ll use these details for your quote and policy documents.
          </p>
        </div>

        {/* Context pill showing confirmed business */}
        <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-white border border-[#E5E2D9]">
          <div className="flex items-center gap-2.5 min-w-0">
            <Building2 className="w-4 h-4 text-[#FF5C00] shrink-0" />
            <p className="text-sm text-[#1D1D1D] truncate">
              <strong className="font-bold">{answers.businessName}</strong>
              <span className="text-[#5C6963]"> · {answers.businessAddress}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSubStep("business")}
            className="text-xs font-bold text-[#FF5C00] hover:underline shrink-0"
          >
            Change
          </button>
        </div>

        <div className="space-y-5">
          <div className="space-y-2">
            <label htmlFor="contactName" className="block text-base font-semibold text-[#1D1D1D]">
              Your full name
            </label>
            <input
              id="contactName"
              type="text"
              autoFocus
              value={answers.contactName}
              onChange={(e) => {
                updateAnswers({ contactName: e.target.value });
                clearFieldError("contactName");
              }}
              placeholder="e.g. Alex Morgan"
              aria-invalid={!!errors.contactName}
              className={`w-full px-4 py-3.5 rounded-xl bg-white border-[1.5px] text-base font-medium text-[#1D1D1D] placeholder:text-[#8E9994] placeholder:font-normal focus:outline-none focus:ring-2 focus:ring-[#1D1D1D]/15 ${
                errors.contactName
                  ? "border-rose-500"
                  : "border-[#CFCBC2] focus:border-[#1D1D1D]"
              }`}
            />
            {errors.contactName && (
              <p role="alert" className="text-sm font-medium text-rose-600">
                {errors.contactName}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor="contactEmail" className="block text-base font-semibold text-[#1D1D1D]">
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
              className={`w-full px-4 py-3.5 rounded-xl bg-white border-[1.5px] text-base font-medium text-[#1D1D1D] placeholder:text-[#8E9994] placeholder:font-normal focus:outline-none focus:ring-2 focus:ring-[#1D1D1D]/15 ${
                errors.contactEmail
                  ? "border-rose-500"
                  : "border-[#CFCBC2] focus:border-[#1D1D1D]"
              }`}
            />
            {errors.contactEmail && (
              <p role="alert" className="text-sm font-medium text-rose-600">
                {errors.contactEmail}
              </p>
            )}
          </div>
        </div>

        {hasErrors && (
          <div
            role="alert"
            className="flex items-center gap-2 px-4 py-3.5 rounded-xl bg-rose-50 border border-rose-200 text-sm font-medium text-rose-700"
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>Please complete the highlighted fields to continue.</span>
          </div>
        )}

        <div className="pt-2 flex items-center justify-end">
          <button
            type="submit"
            className="w-full sm:w-auto min-w-[200px] px-10 py-3.5 rounded-full bg-[#FF5C00] hover:bg-[#E05000] text-white text-base font-bold shadow-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5C00] focus-visible:ring-offset-2"
          >
            Continue
          </button>
        </div>
      </form>
    );
  }

  // Sub-step 2a: Tell us about your business
  return (
    <form onSubmit={handleBusinessContinue} noValidate className="space-y-6">
      <div className="relative space-y-2">
        <button
          type="button"
          onClick={() => setCurrentStep(1)}
          aria-label="Back to business activity"
          className="mb-2 md:mb-0 md:absolute md:-left-16 md:top-1 inline-flex items-center justify-center w-12 h-11 rounded-full text-[#1D1D1D] hover:bg-black/5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D1D1D]"
        >
          <svg width="34" height="24" viewBox="0 0 34 24" fill="none" aria-hidden="true">
            <path
              d="M32 12H3M3 12L11.5 3.5M3 12L11.5 20.5"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
        <h1 className="text-3xl sm:text-[40px] font-extrabold tracking-[-0.03em] text-[#1D1D1D] leading-[1.1]">
          Tell us about your business.
        </h1>
        <p className="text-base sm:text-lg font-medium text-[#5C6963]">
          Search by trading name or enter your address manually.
        </p>
      </div>

      {/* Business Name Search Combobox */}
      <div ref={nameBoxRef} className="space-y-2 relative">
        <label htmlFor="businessName" className="block text-base font-semibold text-[#1D1D1D]">
          Business name
        </label>
        <div className="relative">
          <Search className="w-5 h-5 text-[#5C6963] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id="businessName"
            type="text"
            role="combobox"
            aria-expanded={showNameSuggestions}
            aria-autocomplete="list"
            autoComplete="off"
            value={answers.businessName}
            onFocus={() => setShowNameSuggestions(true)}
            onChange={(e) => {
              const val = e.target.value;
              if (verifiedEntry) {
                updateAnswers({
                  businessName: val,
                  premises: "",
                  businessAddress: "",
                });
                setVerifiedEntry(null);
              } else {
                updateAnswers({ businessName: val });
              }
              setShowNameSuggestions(true);
              clearFieldError("businessName");
            }}
            placeholder="Search your business name"
            aria-invalid={!!errors.businessName}
            className={`w-full pl-12 pr-4 py-3.5 rounded-xl bg-white border-[1.5px] text-base font-medium text-[#1D1D1D] placeholder:text-[#8E9994] placeholder:font-normal shadow-2xs focus:outline-none focus:ring-2 focus:ring-[#1D1D1D]/15 ${
              errors.businessName
                ? "border-rose-500"
                : "border-[#CFCBC2] focus:border-[#1D1D1D]"
            }`}
          />
        </div>
        {errors.businessName && (
          <p role="alert" className="text-sm font-medium text-rose-600">
            {errors.businessName}
          </p>
        )}

        {showNameSuggestions && (
          <div
            role="listbox"
            className="absolute z-20 left-0 right-0 mt-1.5 bg-white rounded-2xl border border-[#DDD7CB] shadow-xl overflow-hidden divide-y divide-[#F1EDE4]"
          >
            {answers.businessName.trim().length > 0 && (
              <button
                type="button"
                onClick={() => setShowNameSuggestions(false)}
                className="w-full flex items-center gap-2.5 px-4 py-3 text-left text-sm text-[#5C6963] bg-[#FAF9F6] hover:bg-[#F3F1EC] transition-colors"
              >
                <Pencil className="w-4 h-4 text-[#FF5C00] shrink-0" />
                <span>
                  Use <strong className="text-[#1D1D1D]">&ldquo;{answers.businessName.trim()}&rdquo;</strong> — enter details manually
                </span>
              </button>
            )}

            {filteredBusinesses.length > 0 ? (
              <div className="max-h-60 overflow-y-auto divide-y divide-[#F1EDE4]">
                <div className="px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-[#8E9994] bg-white">
                  {nameQuery ? "Matching UK businesses" : "Registered UK businesses"}
                </div>
                {filteredBusinesses.map((entry) => (
                  <button
                    key={entry.id}
                    type="button"
                    role="option"
                    aria-selected={verifiedEntry?.id === entry.id}
                    onClick={() => handleSelectDirectoryMatch(entry)}
                    className="w-full flex items-center justify-between gap-3 px-4 py-3.5 text-left hover:bg-[#F8F7F4] transition-colors"
                  >
                    <div className="flex items-start gap-3">
                      <MapPin className="w-4 h-4 text-[#FF5C00] shrink-0 mt-1" />
                      <div>
                        <p className="text-sm font-bold text-[#1D1D1D]">
                          <HighlightMatch text={entry.businessName} query={answers.businessName} />
                        </p>
                        <p className="text-xs text-[#5C6963]">{entry.businessAddress}</p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#8E9994] shrink-0" />
                  </button>
                ))}
              </div>
            ) : (
              <div className="px-4 py-4 flex items-center gap-3 text-sm text-[#5C6963]">
                <Building2 className="w-4 h-4 text-[#8E9994] shrink-0" />
                <span>No directory match found — keep typing and fill in your address below.</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Upgraded Full-Bleed Light-Mode Stylized Map Confirmation Card */}
      {verifiedEntry && (
        <div className="rounded-2xl bg-white border-[1.5px] border-[#DDD7CB] shadow-sm overflow-hidden">
          <div className="relative h-36 bg-[#F4F3EE] overflow-hidden">
            <svg
              viewBox="0 0 740 160"
              preserveAspectRatio="xMidYMid slice"
              className="w-full h-full block"
              aria-hidden="true"
            >
              {/* Base canvas */}
              <rect width="740" height="160" fill="#F4F3EE" />
              {/* Subtle park & green space */}
              <path d="M0 0 H155 L130 70 H0 Z" fill="#E6EFE4" />
              <rect x="530" y="96" width="145" height="64" rx="10" fill="#E6EFE4" />
              {/* Subtle river curve */}
              <path
                d="M640 -10 C620 45, 675 95, 750 130"
                stroke="#DCEAF5"
                strokeWidth="22"
                fill="none"
              />
              {/* City blocks */}
              <rect x="180" y="16" width="84" height="36" rx="4" fill="#EAE7DE" />
              <rect x="295" y="16" width="96" height="36" rx="4" fill="#EAE7DE" />
              <rect x="420" y="16" width="90" height="36" rx="4" fill="#EAE7DE" />
              <rect x="180" y="76" width="76" height="58" rx="4" fill="#EAE7DE" />
              <rect x="415" y="76" width="94" height="58" rx="4" fill="#EAE7DE" />
              {/* Secondary roads */}
              <path
                d="M0 64 L740 64 M0 140 L740 140 M162 0 L162 160 M280 0 L280 160 M522 0 L522 160"
                stroke="#FFFFFF"
                strokeWidth="7"
              />
              {/* Primary avenue */}
              <path
                d="M370 0 L370 160 M240 0 L310 160"
                stroke="#FFFFFF"
                strokeWidth="12"
              />
              <path
                d="M370 0 L370 160"
                stroke="#F2E4D5"
                strokeWidth="2"
                strokeDasharray="6 6"
              />
              {/* Street label */}
              <text
                x="384"
                y="56"
                fill="#8B887F"
                fontSize="10"
                fontWeight="600"
                fontFamily="sans-serif"
              >
                Willow Ln
              </text>
              {/* Location pulse & pin */}
              <circle cx="370" cy="84" r="24" fill="#FF5C00" fillOpacity="0.14" />
              <circle cx="370" cy="84" r="11" fill="#FF5C00" fillOpacity="0.22" />
              <circle cx="370" cy="84" r="6.5" fill="#FF5C00" stroke="#FFFFFF" strokeWidth="2.5" />
            </svg>
            <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/95 border border-[#E6E1D6] text-xs font-bold text-[#1D1D1D] shadow-xs">
              We found your shop
            </div>
          </div>
          <div className="p-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-base font-bold text-[#1D1D1D]">{answers.businessName}</p>
              <p className="text-sm text-[#5C6963]">{answers.businessAddress}</p>
            </div>
            <div className="hidden sm:flex items-center gap-1.5 text-sm text-[#1D1D1D] font-semibold">
              <ShieldCheck className="w-4 h-4 text-[#FF5C00]" />
              <span>{verifiedEntry.city} verified</span>
            </div>
          </div>
        </div>
      )}

      {/* Searchable Primary Location Address Combobox */}
      <div ref={addressBoxRef} className="space-y-2 relative">
        <label htmlFor="businessAddress" className="block text-base font-semibold text-[#1D1D1D]">
          Primary location address
        </label>
        <input
          id="businessAddress"
          type="text"
          role="combobox"
          aria-expanded={showAddressSuggestions}
          aria-autocomplete="list"
          autoComplete="off"
          value={answers.businessAddress}
          onFocus={() => setShowAddressSuggestions(true)}
          onChange={(e) => {
            updateAnswers({ businessAddress: e.target.value });
            setShowAddressSuggestions(true);
            clearFieldError("businessAddress");
          }}
          placeholder="e.g. 24 Willow Lane, Bristol, BS1 4QA"
          aria-invalid={!!errors.businessAddress}
          className={`w-full px-4 py-3.5 rounded-xl bg-white border-[1.5px] text-base font-medium text-[#1D1D1D] placeholder:text-[#8E9994] placeholder:font-normal focus:outline-none focus:ring-2 focus:ring-[#1D1D1D]/15 ${
            errors.businessAddress
              ? "border-rose-500"
              : "border-[#CFCBC2] focus:border-[#1D1D1D]"
          }`}
        />
        {errors.businessAddress && (
          <p role="alert" className="text-sm font-medium text-rose-600">
            {errors.businessAddress}
          </p>
        )}

        {showAddressSuggestions && filteredAddresses.length > 0 && (
          <div
            role="listbox"
            className="absolute z-20 left-0 right-0 mt-1.5 bg-white rounded-2xl border border-[#DDD7CB] shadow-xl overflow-hidden max-h-56 overflow-y-auto divide-y divide-[#F1EDE4]"
          >
            {filteredAddresses.map((addr) => (
              <button
                key={addr}
                type="button"
                role="option"
                aria-selected={answers.businessAddress === addr}
                onClick={() => {
                  updateAnswers({ businessAddress: addr });
                  setShowAddressSuggestions(false);
                  clearFieldError("businessAddress");
                }}
                className="w-full px-4 py-3.5 text-left text-sm text-[#4B5563] hover:bg-[#F8F7F4] transition-colors flex items-center gap-2.5"
              >
                <MapPin className="w-4 h-4 text-[#8E9994] shrink-0" />
                <span>
                  <HighlightMatch text={addr} query={answers.businessAddress} />
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Premises setup */}
      <div className="space-y-2">
        <label htmlFor="premises" className="block text-base font-semibold text-[#1D1D1D]">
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
          className={`w-full px-4 py-3.5 rounded-xl bg-white border-[1.5px] text-base font-medium text-[#1D1D1D] placeholder:text-[#8E9994] placeholder:font-normal focus:outline-none focus:ring-2 focus:ring-[#1D1D1D]/15 ${
            errors.premises
              ? "border-rose-500"
              : "border-[#CFCBC2] focus:border-[#1D1D1D]"
          }`}
        />
        {errors.premises && (
          <p role="alert" className="text-sm font-medium text-rose-600">
            {errors.premises}
          </p>
        )}
      </div>

      {hasErrors && (
        <div
          role="alert"
          className="flex items-center gap-2 px-4 py-3.5 rounded-xl bg-rose-50 border border-rose-200 text-sm font-medium text-rose-700"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>Please complete the highlighted fields to continue.</span>
        </div>
      )}

      <div className="pt-2 flex items-center justify-end">
        <button
          type="submit"
          className="w-full sm:w-auto min-w-[200px] px-10 py-3.5 rounded-full bg-[#FF5C00] hover:bg-[#E05000] text-white text-base font-bold shadow-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5C00] focus-visible:ring-offset-2"
        >
          Continue
        </button>
      </div>
    </form>
  );
}