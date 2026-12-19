"use client";

import React, { useRef, useState } from "react";
import {
  UtensilsCrossed,
  ShoppingBag,
  Coffee,
  Croissant,
  Truck,
  LayoutGrid,
  Search,
  AlertCircle,
  Check,
  ShieldCheck,
  X,
} from "lucide-react";
import { useHearthStore } from "@/lib/store";
import { step1Schema } from "@/lib/schema";

const INDUSTRIES = [
  {
    id: "food-bev",
    label: "Food & Beverage",
    icon: UtensilsCrossed,
    defaultActivity: "Food and beverage retail shop",
  },
  {
    id: "bakery",
    label: "Bakery & Patisserie",
    icon: Croissant,
    defaultActivity: "Retail bakery selling bread, cakes and pastries",
  },
  {
    id: "cafe",
    label: "Café & Coffee Shop",
    icon: Coffee,
    defaultActivity: "Artisan café serving coffee and baked goods",
  },
  {
    id: "retail",
    label: "Retail & Shops",
    icon: ShoppingBag,
    defaultActivity: "Independent retail shop",
  },
  {
    id: "catering",
    label: "Catering & Events",
    icon: Truck,
    defaultActivity: "Event catering and mobile food service",
  },
  {
    id: "more",
    label: "More Industries",
    icon: LayoutGrid,
    defaultActivity: "",
  },
];

export function Step1Activity() {
  const answers = useHearthStore((s) => s.answers);
  const updateAnswers = useHearthStore((s) => s.updateAnswers);
  const setCurrentStep = useHearthStore((s) => s.setCurrentStep);

  const inputRef = useRef<HTMLInputElement>(null);
  const [selectedIndustry, setSelectedIndustry] = useState<string | null>(
    answers.businessActivity ? "bakery" : null
  );
  const [error, setError] = useState<string | null>(null);

  const handleIndustryClick = (ind: (typeof INDUSTRIES)[number]) => {
    setSelectedIndustry(ind.id);
    setError(null);

    if (ind.id === "more") {
      updateAnswers({ businessActivity: "" });
      setTimeout(() => inputRef.current?.focus(), 0);
    } else {
      updateAnswers({ businessActivity: ind.defaultActivity });
    }
  };

  const handleContinue = (e: React.FormEvent) => {
    e.preventDefault();
    const result = step1Schema.safeParse({
      businessActivity: answers.businessActivity,
    });

    if (!result.success) {
      setError(
        result.error.issues[0]?.message ?? "Please describe your business activity."
      );
      return;
    }

    setError(null);
    setCurrentStep(2);
  };

  return (
    <form onSubmit={handleContinue} noValidate className="space-y-6">
      {/* Big, bold headline */}
      <div className="space-y-2">
        <h1 className="text-3xl sm:text-[40px] font-extrabold tracking-[-0.03em] text-[#1D1D1D] leading-[1.1]">
          Let&apos;s get you covered!
        </h1>
        <p className="text-base sm:text-lg font-medium text-[#16221D]">
          What industry best fits your business?
        </p>
      </div>

      {/* Big 2x3 Tactile Icon Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5">
        {INDUSTRIES.map((ind) => {
          const Icon = ind.icon;
          const isSelected = selectedIndustry === ind.id;

          return (
            <button
              key={ind.id}
              type="button"
              onClick={() => handleIndustryClick(ind)}
              aria-pressed={isSelected}
              className={`group relative flex flex-col items-center justify-center gap-3 px-4 py-6 min-h-[126px] rounded-2xl border-[1.5px] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D1D1D] focus-visible:ring-offset-2 ${
                isSelected
                  ? "bg-[#1D1D1D]/[0.05] border-[#1D1D1D] ring-1 ring-[#1D1D1D] shadow-md"
                  : "bg-white border-[#CFCBC2] hover:border-[#1D1D1D] hover:shadow-md"
              }`}
            >
              {isSelected && (
                <span className="absolute top-2.5 right-2.5 w-5 h-5 rounded-full bg-[#1D1D1D] text-white flex items-center justify-center">
                  <Check className="w-3 h-3 stroke-[3]" />
                </span>
              )}
              <div
                className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors ${
                  isSelected
                    ? "bg-[#1D1D1D] text-white"
                    : "bg-[#FFF3EC] text-[#FF5C00] group-hover:bg-[#1D1D1D] group-hover:text-white"
                }`}
              >
                <Icon className="w-7 h-7 stroke-[1.8]" />
              </div>
              <span
                className={`text-[15px] font-bold text-center leading-snug ${
                  isSelected ? "text-[#1D1D1D]" : "text-[#16221D]"
                }`}
              >
                {ind.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Business Activity Input */}
      <div className="space-y-2">
        <label
          htmlFor="businessActivity"
          className="block text-base font-semibold text-[#16221D]"
        >
          Your specific business activity:
        </label>
        <div className="relative">
          <Search className="w-5 h-5 text-[#5C6963] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            ref={inputRef}
            id="businessActivity"
            type="text"
            value={answers.businessActivity}
            onChange={(e) => {
              const val = e.target.value;
              updateAnswers({ businessActivity: val });
              const matched = INDUSTRIES.find(
                (i) => i.id !== "more" && i.defaultActivity.toLowerCase() === val.trim().toLowerCase()
              );
              setSelectedIndustry(val.trim() ? (matched ? matched.id : "more") : null);
              if (error) setError(null);
            }}
            placeholder={
              selectedIndustry === "more"
                ? "Type your specific business activity..."
                : "e.g. Retail bakery selling bread, cakes and pastries"
            }
            aria-invalid={!!error}
            aria-describedby={error ? "activity-error" : undefined}
            className={`w-full pl-12 pr-11 py-3.5 rounded-xl bg-white border-[1.5px] text-base font-medium text-[#16221D] placeholder:text-[#8E9994] placeholder:font-normal shadow-2xs transition-all focus:outline-none focus:ring-2 focus:ring-[#1D1D1D]/15 ${
              error
                ? "border-rose-500 focus:border-rose-500"
                : "border-[#CFCBC2] focus:border-[#1D1D1D]"
            }`}
          />
          {answers.businessActivity && (
            <button
              type="button"
              onClick={() => { updateAnswers({ businessActivity: "" }); setSelectedIndustry(null); }}
              aria-label="Clear activity"
              className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-[#5C6963] hover:text-[#16221D] hover:bg-[#F8F7F4]"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {error && (
          <p
            id="activity-error"
            role="alert"
            className="flex items-center gap-1.5 text-sm font-medium text-rose-600 pt-1"
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </p>
        )}
      </div>

      {/* Footer Row: Trust microcopy + Big Burnt Amber Pill CTA */}
      <div className="pt-1 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-sm text-[#5C6963]">
          <ShieldCheck className="w-4 h-4 text-[#1D1D1D] shrink-0" />
          <span>No account required · Progress saved automatically.</span>
        </div>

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