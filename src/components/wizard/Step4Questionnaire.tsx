"use client";

import React, { useState } from "react";
import { AlertCircle } from "lucide-react";
import { useHearthStore } from "@/lib/store";
import { step4Schema } from "@/lib/schema";

type FieldErrors = Partial<
  Record<
    | "tradingSince"
    | "annualTurnover"
    | "employeesInput"
    | "previousClaims"
    | "equipmentCoverAmount"
    | "coverStartDate",
    string
  >
>;

export function Step4Questionnaire() {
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

    const result = step4Schema.safeParse({
      tradingSince: answers.tradingSince,
      annualTurnover: answers.annualTurnover,
      employeesInput: answers.employeesInput,
      previousClaims: answers.previousClaims,
      equipmentCoverAmount: answers.coverBusinessEquipment ? answers.equipmentCoverAmount : "15000",
      coverStartDate: answers.coverStartDate,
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

    const parsedEmployees = Number(answers.employeesInput.trim());
    updateAnswers({ employees: parsedEmployees });
    setErrors({});
    setCurrentStep(5);
  };

  const hasErrors = Object.values(errors).some(Boolean);

  return (
    <form onSubmit={handleContinue} noValidate className="space-y-6">
      {/* Header with wide hanging back arrow */}
      <div className="relative space-y-2">
        <button
          type="button"
          onClick={() => setCurrentStep(3)}
          aria-label="Back to cover selection"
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
          A few final details for your rate.
        </h1>
        <p className="text-base sm:text-lg font-medium text-[#5C6963]">
          These help us calculate an accurate price for your business.
        </p>
      </div>

      <div className="space-y-5">
        {/* Trading since & Annual turnover */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <label htmlFor="tradingSince" className="block text-base font-semibold text-[#1D1D1D]">
              Trading since (year)
            </label>
            <input
              id="tradingSince"
              type="text"
              inputMode="numeric"
              value={answers.tradingSince}
              onChange={(e) => {
                updateAnswers({ tradingSince: e.target.value });
                clearFieldError("tradingSince");
              }}
              placeholder="e.g. 2023"
              aria-invalid={!!errors.tradingSince}
              className={`w-full px-4 py-3.5 rounded-xl bg-white border-[1.5px] text-base font-medium text-[#1D1D1D] tabular-nums placeholder:text-[#8E9994] placeholder:font-normal focus:outline-none focus:ring-2 focus:ring-[#1D1D1D]/15 ${
                errors.tradingSince
                  ? "border-rose-500"
                  : "border-[#CFCBC2] focus:border-[#1D1D1D]"
              }`}
            />
            {errors.tradingSince && (
              <p role="alert" className="text-sm font-medium text-rose-600">
                {errors.tradingSince}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <label htmlFor="annualTurnover" className="block text-base font-semibold text-[#1D1D1D]">
              Estimated annual turnover
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-base font-semibold text-[#5C6963]">
                £
              </span>
              <input
                id="annualTurnover"
                type="text"
                inputMode="numeric"
                value={answers.annualTurnover}
                onChange={(e) => {
                  updateAnswers({ annualTurnover: e.target.value });
                  clearFieldError("annualTurnover");
                }}
                placeholder="180000"
                aria-invalid={!!errors.annualTurnover}
                className={`w-full pl-9 pr-4 py-3.5 rounded-xl bg-white border-[1.5px] text-base font-medium text-[#1D1D1D] tabular-nums placeholder:text-[#8E9994] placeholder:font-normal focus:outline-none focus:ring-2 focus:ring-[#1D1D1D]/15 ${
                  errors.annualTurnover
                    ? "border-rose-500"
                    : "border-[#CFCBC2] focus:border-[#1D1D1D]"
                }`}
              />
            </div>
            {errors.annualTurnover && (
              <p role="alert" className="text-sm font-medium text-rose-600">
                {errors.annualTurnover}
              </p>
            )}
          </div>
        </div>

        {/* Employees Count */}
        <div className="space-y-2">
          <label htmlFor="employeesInput" className="block text-base font-semibold text-[#1D1D1D]">
            Number of employees
          </label>
          <input
            id="employeesInput"
            type="text"
            inputMode="numeric"
            value={answers.employeesInput}
            onChange={(e) => {
              updateAnswers({ employeesInput: e.target.value });
              clearFieldError("employeesInput");
            }}
            placeholder="e.g. 2"
            aria-invalid={!!errors.employeesInput}
            className={`w-full sm:w-48 px-4 py-3.5 rounded-xl bg-white border-[1.5px] text-base font-medium text-[#1D1D1D] tabular-nums placeholder:text-[#8E9994] placeholder:font-normal focus:outline-none focus:ring-2 focus:ring-[#1D1D1D]/15 ${
              errors.employeesInput
                ? "border-rose-500"
                : "border-[#CFCBC2] focus:border-[#1D1D1D]"
            }`}
          />
          <p className="text-sm text-[#5C6963]">
            Include full-time and part-time staff working in the business.
          </p>
          {errors.employeesInput && (
            <p role="alert" className="text-sm font-medium text-rose-600">
              {errors.employeesInput}
            </p>
          )}
        </div>

        {/* Previous Claims */}
        <div className="space-y-2.5">
          <span className="block text-base font-semibold text-[#1D1D1D]">
            Have you had any insurance claims in the last 3 years?
          </span>
          <div className="flex flex-wrap items-center gap-3">
            {["None", "Yes, 1 or more"].map((option) => {
              const selected = answers.previousClaims === option;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => {
                    updateAnswers({ previousClaims: option });
                    clearFieldError("previousClaims");
                  }}
                  aria-pressed={selected}
                  className={`flex items-center gap-2.5 px-5 py-3 rounded-xl border-[1.5px] text-base font-semibold transition-colors ${
                    selected
                      ? "border-[#1D1D1D] bg-[#1D1D1D]/[0.05] text-[#1D1D1D]"
                      : "border-[#CFCBC2] bg-white text-[#1D1D1D] hover:bg-[#FAF8F4]"
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded-full border-[1.5px] flex items-center justify-center ${
                      selected ? "border-[#1D1D1D]" : "border-[#B8B2A6]"
                    }`}
                  >
                    {selected && <span className="w-2 h-2 rounded-full bg-[#1D1D1D]" />}
                  </span>
                  <span>{option === "None" ? "No claims" : option}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Equipment cover amount & Cover start date */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {answers.coverBusinessEquipment && (
            <div className="space-y-2">
              <label htmlFor="equipmentCoverAmount" className="block text-base font-semibold text-[#1D1D1D]">
                Business equipment cover amount
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-base font-semibold text-[#5C6963]">
                  £
                </span>
                <input
                  id="equipmentCoverAmount"
                  type="text"
                  value={answers.equipmentCoverAmount}
                  onChange={(e) => {
                    updateAnswers({ equipmentCoverAmount: e.target.value });
                    clearFieldError("equipmentCoverAmount");
                  }}
                  className="w-full pl-9 pr-4 py-3.5 rounded-xl bg-white border-[1.5px] border-[#CFCBC2] text-base font-medium text-[#1D1D1D] tabular-nums focus:outline-none focus:border-[#1D1D1D] focus:ring-2 focus:ring-[#1D1D1D]/15"
                />
              </div>
            </div>
          )}

          <div className="space-y-2">
            <label htmlFor="coverStartDate" className="block text-base font-semibold text-[#1D1D1D]">
              Cover start date
            </label>
            <input
              id="coverStartDate"
              type="date"
              value={answers.coverStartDate}
              onChange={(e) => {
                updateAnswers({ coverStartDate: e.target.value });
                clearFieldError("coverStartDate");
              }}
              className="w-full px-4 py-3.5 rounded-xl bg-white border-[1.5px] border-[#CFCBC2] text-base font-medium text-[#1D1D1D] tabular-nums focus:outline-none focus:border-[#1D1D1D] focus:ring-2 focus:ring-[#1D1D1D]/15"
            />
          </div>
        </div>
      </div>

      {hasErrors && (
        <div
          role="alert"
          className="flex items-center gap-2 px-4 py-3.5 rounded-xl bg-rose-50 border border-rose-200 text-sm font-medium text-rose-700"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>Please fix the highlighted fields before continuing.</span>
        </div>
      )}

      <div className="pt-2 flex items-center justify-end">
        <button
          type="submit"
          className="w-full sm:w-auto min-w-[200px] px-10 py-3.5 rounded-full bg-[#FF5C00] hover:bg-[#E05000] text-white text-base font-bold shadow-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5C00] focus-visible:ring-offset-2"
        >
          Review answers
        </button>
      </div>
    </form>
  );
}