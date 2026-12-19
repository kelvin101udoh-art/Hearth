"use client";

import React, { useState, useEffect } from "react";
import { X, Users, AlertCircle, Info } from "lucide-react";
import { useHearthStore } from "@/lib/store";
import { employeeCountSchema } from "@/lib/schema";

interface EditEmployeesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function EditEmployeesModal({ isOpen, onClose }: EditEmployeesModalProps) {
  const answers = useHearthStore((s) => s.answers);
  const quotedEmployees = useHearthStore((s) => s.quotedEmployees);
  const recalculateQuote = useHearthStore((s) => s.recalculateQuote);

  const [draftCount, setDraftCount] = useState(
    String(answers.employees ?? answers.employeesInput ?? "2")
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setDraftCount(String(answers.employees ?? answers.employeesInput ?? "2"));
      setError(null);
    }
  }, [isOpen, answers.employees, answers.employeesInput]);

  if (!isOpen) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = employeeCountSchema.safeParse(draftCount);

    if (!result.success) {
      setError(result.error.issues[0]?.message ?? "Enter a valid employee count.");
      return;
    }

    const parsed = Number(draftCount.trim());
    setError(null);

    // If unchanged and price isn't stale, just close without unnecessary recalc
    if (parsed === quotedEmployees) {
      onClose();
      return;
    }

    onClose();
    await recalculateQuote(parsed);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#16221D]/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-employees-title"
    >
      <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-[#E6E1D6] overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-[#E6E1D6]">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#FF5C00]">
              <Users className="w-3.5 h-3.5" />
              <span>Edit Saved Answers</span>
            </div>
            <h2
              id="edit-employees-title"
              className="text-xl font-semibold text-[#1D1D1D]"
            >
              Update employee count
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-[#5C6963] hover:text-[#16221D] hover:bg-[#FAF8F4] transition-colors"
            aria-label="Cancel and close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSave} noValidate>
          <div className="p-6 space-y-5">
            {/* Preserved Context Readout */}
            <div className="p-4 rounded-2xl bg-[#FAF8F4] border border-[#E6E1D6] text-xs space-y-1.5">
              <div className="flex justify-between gap-2">
                <span className="text-[#5C6963]">Business</span>
                <span className="font-medium text-[#16221D]">
                  {answers.businessName || "Willow Bakery"}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#5C6963]">Premises</span>
                <span className="font-medium text-[#16221D] text-right">
                  {answers.businessAddress || "24 Willow Lane, Bristol, BS1 4QA"}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#5C6963]">Cover</span>
                <span className="font-medium text-[#16221D]">
                  £1M Liability · £15k Equipment
                </span>
              </div>
            </div>

            {/* Employee Count Input */}
            <div className="space-y-2">
              <label
                htmlFor="modal-employees"
                className="block text-sm font-medium text-[#16221D]"
              >
                Number of employees
              </label>
              <input
                id="modal-employees"
                type="text"
                inputMode="numeric"
                value={draftCount}
                onChange={(e) => {
                  setDraftCount(e.target.value);
                  if (error) setError(null);
                }}
                autoFocus
                aria-invalid={!!error}
                aria-describedby={error ? "modal-employees-error" : undefined}
                className={`w-full px-4 py-3 rounded-xl bg-white border text-base font-medium text-[#16221D] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1D1D1D]/20 ${
                  error
                    ? "border-rose-500 focus:border-rose-500"
                    : "border-[#D9D3C7] focus:border-[#1D1D1D]"
                }`}
              />
              {error ? (
                <p
                  id="modal-employees-error"
                  role="alert"
                  className="flex items-center gap-1.5 text-xs font-medium text-rose-600"
                >
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{error}</span>
                </p>
              ) : (
                <p className="text-xs text-[#5C6963]">
                  All other business answers and cover limits will stay unchanged.
                </p>
              )}
            </div>

            <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#1D1D1D]/[0.04] border border-[#1D1D1D]/10 text-xs text-[#5C6963]">
              <Info className="w-4 h-4 text-[#1D1D1D] shrink-0 mt-0.5" />
              <span>
                Saving a new employee count will recalculate your monthly price and require fresh quote acceptance before checkout.
              </span>
            </div>
          </div>

          {/* Sticky Footer */}
          <div className="px-6 py-4 bg-[#FAF8F4] border-t border-[#E6E1D6] flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-[#D9D3C7] bg-white hover:bg-[#F5F2EB] text-sm font-medium text-[#16221D] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#1D1D1D] hover:bg-[#111111] text-white text-sm font-semibold shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D1D1D] focus-visible:ring-offset-2"
            >
              Save &amp; recalculate
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}