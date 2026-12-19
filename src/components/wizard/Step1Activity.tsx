"use client";

import React, { useState } from "react";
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
    defaultActivity: "Retail bakery selling bread, cakes and pastries",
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

const QUICK_TRADES = [
  "Retail bakery selling bread, cakes and pastries",
  "Artisan café with on-premises seating",
  "Wholesale bakery supplying local shops",
];

export function Step1Activity() {
  const answers = useHearthStore((s) => s.answers);
  const updateAnswers = useHearthStore((s) => s.updateAnswers);
  const setCurrentStep = useHearthStore((s) => s.setCurrentStep);

  const [selectedIndustry, setSelectedIndustry] = useState<string | null>(
    answers.businessActivity ? "bakery" : null
  );
  const [error, setError] = useState<string | null>(null);

  const handleIndustryClick = (ind: (typeof INDUSTRIES)[number]) => {
    setSelectedIndustry(ind.id);
    if (ind.defaultActivity) {
      updateAnswers({ businessActivity: ind.defaultActivity });
      setError(null);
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
    <form onSubmit={handleContinue} noValidate className="space-y-8">
      {/* Bold, open headline */}
      <div className="space-y-2">
        <h1 className="text-3xl sm:text-[34px] font-semibold tracking-tight text-[#11382C] leading-tight">
          Let&apos;s get you covered!
        </h1>
        <p className="text-base text-[#5C6963]">
          What industry best fits your business?
        </p>
      </div>

      {/* 2x3 Tactile Icon Grid (ERGO NEXT rhythm) */}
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
              className={`group relative flex flex-col items-center justify-center gap-3 px-4 py-6 rounded-2xl border transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#11382C] focus-visible:ring-offset-2 ${
                isSelected
                  ? "bg-white border-[#11382C] ring-1 ring-[#11382C] shadow-md"
                  : "bg-white border-[#DDD7CB] hover:border-[#11382C]/50 hover:shadow-sm"
              }`}
            >
              {isSelected && (
                <span className="absolute top-2.5 right-2.5 w-5 h-5 rounded-full bg-[#11382C] text-white flex items-center justify-center">
                  <Check className="w-3 h-3 stroke-[3]" />
                </span>
              )}
              <Icon
                className={`w-7 h-7 stroke-[1.6] transition-colors ${
                  isSelected
                    ? "text-[#11382C]"
                    : "text-[#16221D] group-hover:text-[#11382C]"
                }`}
              />
              <span
                className={`text-sm font-semibold text-center leading-snug ${
                  isSelected ? "text-[#11382C]" : "text-[#16221D]"
                }`}
              >
                {ind.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Searchable Business Activity Input */}
      <div className="space-y-2.5">
        <label
          htmlFor="businessActivity"
          className="block text-sm font-medium text-[#16221D]"
        >
          Your specific business activity:
        </label>
        <div className="relative">
          <Search className="w-4 h-4 text-[#5C6963] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id="businessActivity"
            type="text"
            value={answers.businessActivity}
            onChange={(e) => {
              updateAnswers({ businessActivity: e.target.value });
              if (error) setError(null);
            }}
            placeholder="e.g. Retail bakery selling bread, cakes and pastries"
            aria-invalid={!!error}
            aria-describedby={error ? "activity-error" : undefined}
            className={`w-full pl-11 pr-10 py-3.5 rounded-xl bg-white border text-sm text-[#16221D] placeholder:text-[#8E9994] shadow-2xs transition-all focus:outline-none focus:ring-2 focus:ring-[#11382C]/15 ${
              error
                ? "border-rose-500 focus:border-rose-500"
                : "border-[#D5CFC2] focus:border-[#11382C]"
            }`}
          />
          {answers.businessActivity && (
            <button
              type="button"
              onClick={() => updateAnswers({ businessActivity: "" })}
              aria-label="Clear activity"
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-[#8E9994] hover:text-[#16221D] hover:bg-[#FAF8F4]"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Quick-select trade chips */}
        <div className="flex flex-wrap gap-2 pt-1">
          {QUICK_TRADES.map((trade) => {
            const active = answers.businessActivity === trade;
            return (
              <button
                key={trade}
                type="button"
                onClick={() => {
                  updateAnswers({ businessActivity: trade });
                  setSelectedIndustry("bakery");
                  setError(null);
                }}
                className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                  active
                    ? "bg-[#11382C] text-white border-[#11382C]"
                    : "bg-white text-[#5C6963] border-[#E0DACD] hover:border-[#11382C]/40 hover:text-[#16221D]"
                }`}
              >
                {trade}
              </button>
            );
          })}
        </div>

        {error && (
          <p
            id="activity-error"
            role="alert"
            className="flex items-center gap-1.5 text-xs font-medium text-rose-600 pt-1"
          >
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{error}</span>
          </p>
        )}
      </div>

      {/* Footer Row: Trust microcopy + Pill Continue Button */}
      <div className="pt-2 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-xs text-[#5C6963]">
          <ShieldCheck className="w-4 h-4 text-[#11382C] shrink-0" />
          <span>No account required · Progress auto-saved in your browser.</span>
        </div>

        <button
          type="submit"
          className="w-full sm:w-auto px-9 py-3.5 rounded-full bg-[#11382C] hover:bg-[#0B261E] text-white text-sm font-semibold shadow-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#11382C] focus-visible:ring-offset-2"
        >
          Continue
        </button>
      </div>
    </form>
  );
}