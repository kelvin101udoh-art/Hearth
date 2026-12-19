"use client";

import React, { useState } from "react";
import { ArrowRight, Search, CheckCircle2, AlertCircle, Store } from "lucide-react";
import { useHearthStore } from "@/lib/store";
import { step1Schema } from "@/lib/schema";

const SUGGESTED_ACTIVITIES = [
  "Retail bakery selling bread, cakes and pastries",
  "Artisan café with on-premises seating",
  "Wholesale bakery supplying local shops",
  "Patisserie and custom cake studio",
];

export function Step1Activity() {
  const answers = useHearthStore((s) => s.answers);
  const updateAnswers = useHearthStore((s) => s.updateAnswers);
  const setCurrentStep = useHearthStore((s) => s.setCurrentStep);

  const [error, setError] = useState<string | null>(null);

  const handleContinue = (e: React.FormEvent) => {
    e.preventDefault();
    const result = step1Schema.safeParse({
      businessActivity: answers.businessActivity,
    });

    if (!result.success) {
      setError(result.error.issues[0]?.message ?? "Please enter your business activity.");
      return;
    }

    setError(null);
    setCurrentStep(2);
  };

  return (
    <form onSubmit={handleContinue} noValidate className="space-y-8">
      <div className="space-y-2">
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#D96B27]">
          <Store className="w-3.5 h-3.5" />
          <span>Step 1 of 5 · Business Activity</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#11382C]">
          What does your business do?
        </h1>
        <p className="text-sm sm:text-base text-[#5C6963]">
          Tell us your main trade so we can tailor your cover and pricing. No account needed.
        </p>
      </div>

      {/* Main activity input */}
      <div className="space-y-2">
        <label
          htmlFor="businessActivity"
          className="block text-sm font-medium text-[#16221D]"
        >
          Primary business activity
        </label>
        <div className="relative">
          <Search className="w-4 h-4 text-[#5C6963] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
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
            className={`w-full pl-10 pr-4 py-3 rounded-xl bg-white border text-sm text-[#16221D] placeholder:text-[#8E9994] transition-all focus:outline-none focus:ring-2 focus:ring-[#11382C]/20 ${
              error
                ? "border-rose-500 focus:border-rose-500"
                : "border-[#D9D3C7] focus:border-[#11382C]"
            }`}
          />
        </div>
        {error && (
          <p
            id="activity-error"
            role="alert"
            className="flex items-center gap-1.5 text-xs font-medium text-rose-600"
          >
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{error}</span>
          </p>
        )}
      </div>

      {/* Tactile quick-select rows */}
      <div className="space-y-2.5">
        <span className="block text-xs font-medium uppercase tracking-wider text-[#5C6963]">
          Common food &amp; bakery trades
        </span>
        <div className="divide-y divide-[#E6E1D6] border border-[#E6E1D6] rounded-xl bg-white overflow-hidden">
          {SUGGESTED_ACTIVITIES.map((activity) => {
            const isSelected = answers.businessActivity === activity;
            return (
              <button
                key={activity}
                type="button"
                onClick={() => {
                  updateAnswers({ businessActivity: activity });
                  setError(null);
                }}
                className={`w-full flex items-center justify-between px-4 py-3.5 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#11382C] ${
                  isSelected
                    ? "bg-[#11382C]/[0.04] text-[#11382C] font-medium"
                    : "text-[#16221D] hover:bg-[#FAF8F4]"
                }`}
              >
                <span>{activity}</span>
                {isSelected ? (
                  <CheckCircle2 className="w-4 h-4 text-[#11382C] shrink-0" />
                ) : (
                  <span className="w-4 h-4 rounded-full border border-[#CFC8BA] shrink-0" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="pt-2 flex items-center justify-end">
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