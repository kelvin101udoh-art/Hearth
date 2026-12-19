"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { BrandLogo } from "./BrandLogo";
import { TopStepper } from "./TopStepper";

export function AppHeader() {
  return (
    <header className="sticky top-0 z-30 bg-white border-b border-[#E5E3DC] shadow-[0_1px_3px_rgba(17,56,44,0.04)] print-hidden">
      {/* Subtle 3px brand signature bar */}
      <div className="h-[3px] w-full bg-gradient-to-r from-[#11382C] via-[#11382C] to-[#D96B27]" />

      <div className="max-w-6xl mx-auto px-4 sm:px-8 py-3.5">
        <div className="grid grid-cols-2 md:grid-cols-3 items-center gap-4">
          <div className="justify-self-start">
            <Link
              href="/"
              className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#11382C] focus-visible:ring-offset-2 rounded-lg inline-block"
              aria-label="Hearth Business Insurance Home"
            >
              <BrandLogo />
            </Link>
          </div>

          <div className="hidden md:block justify-self-center w-full max-w-md">
            <Suspense fallback={<div className="h-11" />}>
              <TopStepper />
            </Suspense>
          </div>

          <div className="justify-self-end" />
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