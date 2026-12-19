"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { TopStepper } from "./TopStepper";

export function AppHeader() {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-[#E6E1D6] print-hidden">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3.5">
        <div className="flex items-center justify-between gap-4">
          <Link
            href="/"
            className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#11382C] focus-visible:ring-offset-2 rounded-lg"
            aria-label="Hearth Business Insurance Home"
          >
            <BrandLogo showTagline />
          </Link>

          <div className="hidden md:block flex-1 max-w-md mx-4">
            <Suspense fallback={<div className="h-11" />}>
              <TopStepper />
            </Suspense>
          </div>

          <div className="flex items-center gap-1.5 text-xs font-medium text-[#5C6963] bg-[#FAF8F4] border border-[#E6E1D6] px-2.5 py-1.5 rounded-full">
            <ShieldCheck className="w-3.5 h-3.5 text-[#11382C]" />
            <span className="hidden sm:inline">Auto-saved in browser</span>
            <span className="sm:hidden">Saved</span>
          </div>
        </div>

        {/* Mobile stepper row */}
        <div className="mt-3 md:hidden">
          <Suspense fallback={<div className="h-8" />}>
            <TopStepper />
          </Suspense>
        </div>
      </div>
    </header>
  );
}