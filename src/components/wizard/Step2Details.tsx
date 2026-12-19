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

export function Step2Details() {
  const answers = useHearthStore((s) => s.answers);
  const updateAnswers = useHearthStore((s) => s.updateAnswers);
  const setCurrentStep = useHearthStore((s) => s.setCurrentStep);

  const comboboxRef = useRef<HTMLDivElement>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [verifiedEntry, setVerifiedEntry] = useState<BusinessDirectoryEntry | null>(
    () =>
      UK_BUSINESS_DIRECTORY.find(
        (b) =>
          b.businessName === answers.businessName &&
          b.businessAddress === answers.businessAddress
      ) ?? null
  );

  // Close dropdown on outside click or Escape key
  useEffect(() => {
    const handlePointerDown = (e: MouseEvent) => {
      if (comboboxRef.current && !comboboxRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowSuggestions(false);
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
    setShowSuggestions(false);
    setErrors((prev) => ({
      ...prev,
      businessName: undefined,
      businessAddress: undefined,
      premises: undefined,
    }));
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
  const query = answers.businessName.trim().toLowerCase();
  const filteredBusinesses = query
    ? UK_BUSINESS_DIRECTORY.filter(
        (b) =>
          b.businessName.toLowerCase().includes(query) ||
          b.businessAddress.toLowerCase().includes(query)
      )
    : UK_BUSINESS_DIRECTORY;

  return (
    <form onSubmit={handleContinue} noValidate className="space-y-6">
      {/* Header with wide hanging back arrow */}
      <div className="relative space-y-2">
        <button
          type="button"
          onClick={() => setCurrentStep(1)}
          aria-label="Back to business activity"
          className="mb-2 md:mb-0 md:absolute md:-left-16 md:top-1 inline-flex items-center justify-center w-12 h-11 rounded-full text-[#1D1D1D] hover:bg-black/5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D1D1D]"
        >
          <svg
            width="34"
            height="24"
            viewBox="0 0 34 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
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
          Now, let&apos;s find your business.
        </h1>
        <p className="text-base sm:text-lg font-medium text-[#5C6963]">
          Search by trading name or enter your details manually.
        </p>
      </div>

      {/* Business Name Search Combobox */}
      <div ref={comboboxRef} className="space-y-2 relative">
        <label htmlFor="businessName" className="block text-base font-semibold text-[#1D1D1D]">
          Business name
        </label>
        <div className="relative">
          <Search className="w-5 h-5 text-[#5C6963] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id="businessName"
            type="text"
            role="combobox"
            aria-expanded={showSuggestions}
            aria-autocomplete="list"
            autoComplete="off"
            value={answers.businessName}
            onFocus={() => setShowSuggestions(true)}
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
              setShowSuggestions(true);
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

        {/* Live Directory Dropdown + Manual Fallback */}
        {showSuggestions && (
          <div
            role="listbox"
            className="absolute z-20 left-0 right-0 mt-1.5 bg-white rounded-2xl border border-[#DDD7CB] shadow-xl overflow-hidden divide-y divide-[#F1EDE4]"
          >
            {/* Pinned manual entry escape hatch when user has typed */}
            {answers.businessName.trim().length > 0 && (
              <button
                type="button"
                onClick={() => setShowSuggestions(false)}
                className="w-full flex items-center gap-2.5 px-4 py-3 text-left text-sm text-[#5C6963] bg-[#FAF9F6] hover:bg-[#F3F1EC] transition-colors"
              >
                <Pencil className="w-4 h-4 text-[#FF5C00] shrink-0" />
                <span>
                  Use <strong className="text-[#1D1D1D]">&ldquo;{answers.businessName.trim()}&rdquo;</strong> — enter details manually
                </span>
              </button>
            )}

            {/* Matching businesses */}
            {filteredBusinesses.length > 0 ? (
              <div className="max-h-64 overflow-y-auto divide-y divide-[#F1EDE4]">
                <div className="px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-[#8E9994] bg-white">
                  {query ? "Matching UK businesses" : "Registered UK businesses"}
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
                          {entry.businessName}
                        </p>
                        <p className="text-xs text-[#5C6963]">
                          {entry.businessAddress}
                        </p>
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

      {/* "We found it!" Custom SVG Map Confirmation Card */}
      {verifiedEntry && (
        <div className="rounded-2xl bg-white border-[1.5px] border-[#DDD7CB] shadow-sm overflow-hidden">
          <div className="relative h-32 bg-[#ECE8DF] overflow-hidden">
            <svg viewBox="0 0 600 160" className="w-full h-full object-cover" aria-hidden="true">
              <rect width="600" height="160" fill="#F2EFE8" />
              <path d="M0 40 L600 40 M0 110 L600 110" stroke="#FFFFFF" strokeWidth="10" />
              <path d="M140 0 L140 160 M320 0 L320 160 M470 0 L470 160" stroke="#FFFFFF" strokeWidth="8" />
              <path d="M210 0 L260 160" stroke="#E5DFD2" strokeWidth="14" />
              <rect x="160" y="54" width="44" height="42" rx="4" fill="#E5DFD2" />
              <rect x="340" y="54" width="60" height="42" rx="4" fill="#E5DFD2" />
              <rect x="490" y="54" width="52" height="42" rx="4" fill="#E5DFD2" />
              <circle cx="320" cy="76" r="22" fill="#FF5C00" fillOpacity="0.14" />
              <circle cx="320" cy="76" r="7" fill="#FF5C00" stroke="#FFFFFF" strokeWidth="2.5" />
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

      {/* Premises & Address */}
      <div className="space-y-5">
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

        <div className="space-y-2">
          <label htmlFor="businessAddress" className="block text-base font-semibold text-[#1D1D1D]">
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
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label htmlFor="contactName" className="block text-base font-semibold text-[#1D1D1D]">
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