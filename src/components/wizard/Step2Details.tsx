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
  streetLabel: string;
  crossStreet: string;
  pinX: number;
  pinY: number;
}

const UK_BUSINESS_DIRECTORY: BusinessDirectoryEntry[] = [
  {
    id: "willow-bakery",
    businessName: WILLOW_BAKERY_FIXTURE.businessName,
    businessAddress: WILLOW_BAKERY_FIXTURE.businessAddress,
    premises: WILLOW_BAKERY_FIXTURE.premises,
    city: "Bristol, UK",
    streetLabel: "Willow Ln",
    crossStreet: "King St",
    pinX: 370,
    pinY: 82,
  },
  {
    id: "hart-flour",
    businessName: "Hart & Flour Bakehouse",
    businessAddress: "18 North Street, Bedminster, Bristol, BS3 1HW",
    premises: "One leased bakery with ovens and counter display on site",
    city: "Bristol, UK",
    streetLabel: "North St",
    crossStreet: "Cannon St",
    pinX: 295,
    pinY: 74,
  },
  {
    id: "clifton-roastery",
    businessName: "Clifton Corner Coffee & Cakes",
    businessAddress: "42 Regent Street, Clifton, Bristol, BS8 4HG",
    premises: "Leased café unit with indoor seating and espresso machinery",
    city: "Bristol, UK",
    streetLabel: "Regent St",
    crossStreet: "Clifton Rd",
    pinX: 430,
    pinY: 78,
  },
  {
    id: "meadow-patisserie",
    businessName: "Meadow Patisserie Ltd",
    businessAddress: "9 Gloucester Road, Bishopston, Bristol, BS7 8AA",
    premises: "High-street patisserie with cold storage and kitchen equipment",
    city: "Bristol, UK",
    streetLabel: "Gloucester Rd",
    crossStreet: "Ashley Down",
    pinX: 345,
    pinY: 90,
  },
  {
    id: "oakwood-deli",
    businessName: "Oakwood Artisan Deli",
    businessAddress: "105 Whiteladies Road, Bristol, BS8 2PB",
    premises: "Leased retail shop with chilled counters and prep kitchen",
    city: "Bristol, UK",
    streetLabel: "Whiteladies Rd",
    crossStreet: "Apsley Rd",
    pinX: 405,
    pinY: 70,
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

  const [subStep, setSubStep] = useState<"business" | "contact">(() => {
    if (typeof window !== "undefined") {
      const target = window.sessionStorage.getItem("corgi_step2_substep");
      if (target === "contact") {
        window.sessionStorage.removeItem("corgi_step2_substep");
        return "contact";
      }
    }
    return "business";
  });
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
              {/* Light mobile-map land base */}
              <rect width="740" height="160" fill="#F3F4F1" />

              {/* Soft parks & green zones */}
              <path d="M0 0 H148 L124 62 H0 Z" fill="#DDEED8" />
              <rect x="545" y="92" width="150" height="68" rx="12" fill="#DDEED8" />

              {/* Soft river / waterway */}
              <path
                d="M650 -10 C628 45, 680 95, 752 132"
                stroke="#C9E2F8"
                strokeWidth="24"
                fill="none"
              />

              {/* Subtle building footprints */}
              <g fill="#E6E7E2">
                <rect x="172" y="14" width="38" height="22" rx="3" />
                <rect x="218" y="18" width="44" height="18" rx="3" />
                <rect x="302" y="14" width="50" height="24" rx="3" />
                <rect x="404" y="16" width="42" height="22" rx="3" />
                <rect x="456" y="14" width="48" height="26" rx="3" />
                <rect x="176" y="76" width="46" height="28" rx="3" />
                <rect x="230" y="82" width="34" height="36" rx="3" />
                <rect x="406" y="78" width="48" height="26" rx="3" />
                <rect x="464" y="80" width="40" height="34" rx="3" />
                <rect x="306" y="102" width="44" height="24" rx="3" />
              </g>

              {/* Fine residential streets (casing + white fill) */}
              <g stroke="#DFE1DA" strokeWidth="6" fill="none" strokeLinecap="round">
                <path d="M0 48 L740 48" />
                <path d="M0 116 L740 116" />
                <path d="M158 0 L158 160" />
                <path d="M276 0 L276 160" />
                <path d="M518 0 L518 160" />
                <path d="M210 48 L210 160" />
                <path d="M452 0 L452 116" />
              </g>
              <g stroke="#FFFFFF" strokeWidth="4.2" fill="none" strokeLinecap="round">
                <path d="M0 48 L740 48" />
                <path d="M0 116 L740 116" />
                <path d="M158 0 L158 160" />
                <path d="M276 0 L276 160" />
                <path d="M518 0 L518 160" />
                <path d="M210 48 L210 160" />
                <path d="M452 0 L452 116" />
              </g>

              {/* Main phone-map arterial road passing through the pin (casing + warm cream fill) */}
              <path
                d={`M0 ${verifiedEntry.pinY} L740 ${verifiedEntry.pinY} M${verifiedEntry.pinX} 0 L${verifiedEntry.pinX} 160`}
                stroke="#E5D5B5"
                strokeWidth="12"
                fill="none"
              />
              <path
                d={`M0 ${verifiedEntry.pinY} L740 ${verifiedEntry.pinY} M${verifiedEntry.pinX} 0 L${verifiedEntry.pinX} 160`}
                stroke="#FFF7E6"
                strokeWidth="9"
                fill="none"
              />

              {/* Crisp street labels */}
              <text
                x={verifiedEntry.pinX + 14}
                y={verifiedEntry.pinY - 12}
                fill="#5F6368"
                fontSize="10.5"
                fontWeight="700"
                fontFamily="sans-serif"
              >
                {verifiedEntry.streetLabel}
              </text>
              <text
                x={Math.max(166, verifiedEntry.pinX - 96)}
                y={verifiedEntry.pinY + 18}
                fill="#7A7F85"
                fontSize="9.5"
                fontWeight="600"
                fontFamily="sans-serif"
              >
                {verifiedEntry.crossStreet}
              </text>

              {/* Mobile-map location halo & pin */}
              <circle
                cx={verifiedEntry.pinX}
                cy={verifiedEntry.pinY}
                r="22"
                fill="#FF5C00"
                fillOpacity="0.14"
              />
              <circle
                cx={verifiedEntry.pinX}
                cy={verifiedEntry.pinY}
                r="8"
                fill="#FF5C00"
                stroke="#FFFFFF"
                strokeWidth="3"
              />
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