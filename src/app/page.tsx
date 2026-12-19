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
      <div className="max-w-[560px] mx-auto pt-6 animate-pulse space-y-6">
        <div className="h-9 w-2/3 bg-gray-100 rounded-lg" />
        <div className="grid grid-cols-3 gap-4">
          <div className="h-28 bg-gray-50 rounded-xl border border-gray-200" />
          <div className="h-28 bg-gray-50 rounded-xl border border-gray-200" />
          <div className="h-28 bg-gray-50 rounded-xl border border-gray-200" />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[560px] mx-auto pt-4 sm:pt-8 pb-16">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        >
          {currentStep === 1 && <Step1Activity />}
          {currentStep === 2 && <Step2Details />}
          {currentStep === 3 && <Step3Cover />}
          {currentStep === 4 && <Step4Questionnaire />}
          {currentStep === 5 && <Step5Summary />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}