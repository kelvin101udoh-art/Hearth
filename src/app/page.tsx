"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useHearthStore } from "@/lib/store";
import { Step1Activity } from "@/components/wizard/Step1Activity";
import { Step2Details } from "@/components/wizard/Step2Details";
import { Step3Cover } from "@/components/wizard/Step3Cover";
import { Step4Questionnaire } from "@/components/wizard/Step4Questionnaire";
import { Step5Summary } from "@/components/wizard/Step5Summary";

export default function QuoteWizardPage() {
  const currentStep = useHearthStore((s) => s.currentStep);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="bg-white rounded-3xl border border-[#E6E1D6] p-6 sm:p-10 shadow-sm animate-pulse space-y-6">
          <div className="h-4 w-32 bg-[#ECE8DF] rounded" />
          <div className="h-8 w-3/4 bg-[#ECE8DF] rounded" />
          <div className="h-12 w-full bg-[#F5F2EB] rounded-xl" />
          <div className="h-40 w-full bg-[#F5F2EB] rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-3xl border border-[#E6E1D6] p-6 sm:p-10 shadow-sm">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
          >
            {currentStep === 1 && <Step1Activity />}
            {currentStep === 2 && <Step2Details />}
            {currentStep === 3 && <Step3Cover />}
            {currentStep === 4 && <Step4Questionnaire />}
            {currentStep === 5 && <Step5Summary />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}