"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  SlidersHorizontal,
  X,
  RotateCcw,
  Sparkles,
  CreditCard,
  AlertTriangle,
} from "lucide-react";
import { useHearthStore } from "@/lib/store";

export function TrialControls() {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  const qaFlags = useHearthStore((s) => s.qaFlags);
  const toggleQaFlag = useHearthStore((s) => s.toggleQaFlag);
  const autofillWillowBakery = useHearthStore((s) => s.autofillWillowBakery);
  const prefillTestCard = useHearthStore((s) => s.prefillTestCard);
  const resetPrototype = useHearthStore((s) => s.resetPrototype);

  const activeFailuresCount = Object.values(qaFlags).filter(Boolean).length;

  const handleReset = () => {
    resetPrototype();
    router.push("/");
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 print-hidden">
      {open ? (
        <div className="w-80 bg-[#16221D] text-white rounded-2xl shadow-2xl border border-white/10 overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-[#D96B27]" />
              <span className="text-xs font-semibold uppercase tracking-wider">
                Trial Controls (QA)
              </span>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-1 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors"
              aria-label="Close trial controls"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4 space-y-4 text-xs">
            {/* Failure Simulation Toggles */}
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-white/60 uppercase tracking-wider">
                <AlertTriangle className="w-3.5 h-3.5 text-[#D96B27]" />
                <span>Simulate Failure States</span>
              </div>

              {(
                [
                  {
                    key: "failGeneration",
                    label: "Quote generation failure",
                  },
                  {
                    key: "failRecalculation",
                    label: "Recalculation failure (stale £65)",
                  },
                  {
                    key: "failPayment",
                    label: "Payment failure (preserve £82)",
                  },
                ] as const
              ).map((item) => {
                const active = qaFlags[item.key];
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => toggleQaFlag(item.key)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg border transition-colors text-left ${
                      active
                        ? "bg-[#D96B27]/20 border-[#D96B27] text-white"
                        : "bg-white/5 border-white/10 text-white/80 hover:bg-white/10"
                    }`}
                  >
                    <span>{item.label}</span>
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase ${
                        active
                          ? "bg-[#D96B27] text-white"
                          : "bg-white/10 text-white/60"
                      }`}
                    >
                      {active ? "ON" : "OFF"}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Quick Helpers */}
            <div className="pt-3 border-t border-white/10 space-y-2">
              <div className="text-[11px] font-medium text-white/60 uppercase tracking-wider">
                Quick Actions
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={autofillWillowBakery}
                  className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-white font-medium transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#D96B27]" />
                  <span>Fill Bakery</span>
                </button>
                <button
                  type="button"
                  onClick={prefillTestCard}
                  className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-white font-medium transition-colors"
                >
                  <CreditCard className="w-3.5 h-3.5 text-[#D96B27]" />
                  <span>Fill Card</span>
                </button>
              </div>
              <button
                type="button"
                onClick={handleReset}
                className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/30 text-rose-100 font-medium transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Prototype to Step 1</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex items-center gap-2 px-3.5 py-2.5 rounded-full bg-[#16221D] text-white text-xs font-medium shadow-lg hover:bg-[#11382C] border border-white/10 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D96B27] focus-visible:ring-offset-2"
        >
          <SlidersHorizontal className="w-3.5 h-3.5 text-[#D96B27]" />
          <span>Trial Controls</span>
          {activeFailuresCount > 0 && (
            <span className="ml-0.5 px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-[#D96B27] text-white tabular-nums">
              {activeFailuresCount}
            </span>
          )}
        </button>
      )}
    </div>
  );
}