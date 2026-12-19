"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { Check } from "lucide-react";
import { useHearthStore } from "@/lib/store";

const STAGES = [
  { id: 1, label: "Start" },
  { id: 2, label: "Details" },
  { id: 3, label: "Cover" },
  { id: 4, label: "Quote" },
  { id: 5, label: "Purchase" },
];

export function TopStepper() {
  const pathname = usePathname();
  const currentStep = useHearthStore((s) => s.currentStep);

  // Map route + wizard step to the 5 high-level stepper stages
  let activeStage = 1;
  let allComplete = false;

  if (pathname.startsWith("/policy")) {
    activeStage = 5;
    allComplete = true;
  } else if (pathname.startsWith("/checkout")) {
    activeStage = 5;
  } else if (pathname.startsWith("/quote")) {
    activeStage = 4;
  } else {
    // Wizard on "/" (Steps 1-5)
    if (currentStep === 1) activeStage = 1;
    else if (currentStep === 2) activeStage = 2;
    else if (currentStep >= 3) activeStage = 3;
  }

  return (
    <nav aria-label="Quote progress" className="w-full">
      {/* Desktop horizontal stepper */}
      <ol className="hidden md:flex items-center justify-center gap-0">
        {STAGES.map((stage, index) => {
          const isCompleted = allComplete || stage.id < activeStage;
          const isCurrent = !allComplete && stage.id === activeStage;
          const isLast = index === STAGES.length - 1;

          return (
            <li key={stage.id} className="flex items-center">
              <div className="flex flex-col items-center relative">
                <div
                  className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold transition-colors ${
                    isCompleted
                      ? "bg-[#11382C] text-white"
                      : isCurrent
                      ? "bg-white text-[#11382C] ring-2 ring-[#11382C]"
                      : "bg-[#F2EFE9] text-[#5C6963] border border-[#DDD7CB]"
                  }`}
                  aria-current={isCurrent ? "step" : undefined}
                >
                  {isCompleted ? (
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  ) : (
                    stage.id
                  )}
                </div>
                <span
                  className={`mt-1.5 text-[11px] font-medium whitespace-nowrap ${
                    isCurrent
                      ? "text-[#11382C] font-semibold"
                      : isCompleted
                      ? "text-[#16221D]"
                      : "text-[#6E7873]"
                  }`}
                >
                  {stage.label}
                </span>
              </div>

              {!isLast && (
                <div
                  className={`w-12 lg:w-16 h-[2px] -mt-5 mx-1.5 transition-colors ${
                    allComplete || stage.id < activeStage
                      ? "bg-[#11382C]"
                      : "bg-[#E6E1D6]"
                  }`}
                  aria-hidden="true"
                />
              )}
            </li>
          );
        })}
      </ol>

      {/* Mobile compact progress indicator */}
      <div className="flex md:hidden flex-col gap-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-[#11382C]">
            {allComplete
              ? "Policy Active"
              : `Step ${activeStage} of ${STAGES.length}: ${
                  STAGES[activeStage - 1]?.label
                }`}
          </span>
          <span className="text-[#5C6963] tabular-nums">
            {allComplete ? "100%" : `${Math.round((activeStage / STAGES.length) * 100)}%`}
          </span>
        </div>
        <div className="w-full h-1.5 bg-[#ECE8DF] rounded-full overflow-hidden">
          <div
            className="h-full bg-[#11382C] rounded-full transition-all duration-300"
            style={{
              width: `${
                allComplete ? 100 : (activeStage / STAGES.length) * 100
              }%`,
            }}
          />
        </div>
      </div>
    </nav>
  );
}