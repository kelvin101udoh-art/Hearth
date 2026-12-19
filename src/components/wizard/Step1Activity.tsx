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
    <form onSubmit={handleContinue} noValidate className="space-y-9">
      {/* Big, bold headline */}
      <div className="space-y-3">
        <h1 className="text-4xl sm:text-[42px] font-extrabold tracking-[-0.03em] text-[#11382C] leading-[1.1]">
          Let&apos;s get you covered!
        </h1>
        <p className="text-lg font-medium text-[#16221D]">
          What industry best fits your business?
        </p>
      </div>

      {/* Big 2x3 Tactile Icon Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {INDUSTRIES.map((ind) => {
          const Icon = ind.icon;
          const isSelected = selectedIndustry === ind.id;

          return (
            <button
              key={ind.id}
              type="button"
              onClick={() => handleIndustryClick(ind)}
              aria-pressed={isSelected}
              className={`group relative flex flex-col items-center justify-center gap-3.5 px-5 py-8 min-h-[148px] rounded-2xl border-[1.5px] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#11382C] focus-visible:ring-offset-2 ${
                isSelected
                  ? "bg-[#11382C]/[0.05] border-[#11382C] ring-1 ring-[#11382C] shadow-md"
                  : "bg-white border-[#CFCBC2] hover:border-[#11382C] hover:shadow-md"
              }`}
            >
              {isSelected && (
                <span className="absolute top-3 right-3 w-6 h-6 rounded-full bg-[#11382C] text-white flex items-center justify-center">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </span>
              )}
              <div
                className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-colors ${
                  isSelected
                    ? "bg-[#11382C] text-white"
                    : "bg-[#FDF3EC] text-[#D96B27] group-hover:bg-[#11382C] group-hover:text-white"
                }`}
              >
                <Icon className="w-8 h-8 stroke-[1.8]" />
              </div>
              <span
                className={`text-[15px] font-bold text-center leading-snug ${
                  isSelected ? "text-[#11382C]" : "text-[#16221D]"
                }`}
              >
                {ind.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Taller, bolder Business Activity Input */}
      <div className="space-y-3">
        <label
          htmlFor="businessActivity"
          className="block text-base font-semibold text-[#16221D]"
        >
          Your specific business activity:
        </label>
        <div className="relative">
          <Search className="w-5 h-5 text-[#5C6963] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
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
            className={`w-full pl-12 pr-11 py-4 rounded-xl bg-white border-[1.5px] text-base font-medium text-[#16221D] placeholder:text-[#8E9994] placeholder:font-normal shadow-2xs transition-all focus:outline-none focus:ring-2 focus:ring-[#11382C]/15 ${
              error
                ? "border-rose-500 focus:border-rose-500"
                : "border-[#CFCBC2] focus:border-[#11382C]"
            }`}
          />
          {answers.businessActivity && (
            <button
              type="button"
              onClick={() => updateAnswers({ businessActivity: "" })}
              aria-label="Clear activity"
              className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1 rounded-full text-[#5C6963] hover:text-[#16221D] hover:bg-[#F8F7F4]"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Quick-select trade chips */}
        <div className="flex flex-wrap gap-2 pt-0.5">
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
                className={`px-3.5 py-2 rounded-full text-xs font-semibold border transition-colors ${
                  active
                    ? "bg-[#11382C] text-white border-[#11382C]"
                    : "bg-white text-[#5C6963] border-[#D5D1C8] hover:border-[#11382C]/50 hover:text-[#16221D]"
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
            className="flex items-center gap-1.5 text-sm font-medium text-rose-600 pt-1"
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </p>
        )}
      </div>

      {/* Footer Row: Trust microcopy + Big Burnt Amber Pill CTA */}
      <div className="pt-3 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-sm text-[#5C6963]">
          <ShieldCheck className="w-4 h-4 text-[#11382C] shrink-0" />
          <span>No account required · Progress auto-saved in your browser.</span>
        </div>

        <button
          type="submit"
          className="w-full sm:w-auto min-w-[210px] px-10 py-4 rounded-full bg-[#D96B27] hover:bg-[#BE591B] text-white text-base font-bold shadow-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96B27] focus-visible:ring-offset-2"
        >
          Continue
        </button>
      </div>
    </form>
  );
}