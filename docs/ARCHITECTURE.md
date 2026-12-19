# Architecture & Design Notes

## Stack & Structure

- **Framework:** Next.js (App Router) with React and TypeScript.
- **Styling:** Tailwind CSS (`@tailwindcss/postcss`) with `Geist` via `next/font`.
- **State Management:** Zustand store holding answers, quote/policy references, acceptance state, payment details, and QA failure flags.
- **Routes:**
  - `/` — Start & industry selection
  - `/quote` — Quote review, contextual employee edit modal, draft certificate preview, declaration gating
  - `/checkout` — Demo card checkout & order summary
  - `/policy/[id]` — Printable certificate of insurance, receipt, copy/download actions

## Key State Invariants

- **Edit Cancellation:** Cancelling the employee edit modal leaves saved answers and quote pricing untouched.
- **Acceptance Invalidation:** Saving a new employee count clears prior acceptance so checkout remains locked until re-confirmed.
- **Failure Recovery:**
  - Quote generation failure retains questionnaire answers and allows retry without duplicate quotes.
  - Recalculation failure flags the prior quote as out-of-date and blocks checkout until retry succeeds.
  - Payment failure preserves the accepted `£82` quote and entered test details without issuing a duplicate policy.

## Design & Engineering Trade-Offs

- **Immediate Browser Persistence vs. Email-Gated Drafts:** Prioritized instant local session recovery via Zustand persistence so users can resume without creating an account or waiting on magic links.
- **Inline Zod Validation vs. Live Mailbox Checks:** Enforced deterministic client-side validation so test inputs (such as `alex@willowbakery.example`) work reliably without external email verification dependencies.
- **Auto-Clearing Premises Logic:** Automatically clears dependent business premises fields when upstream inputs change to preserve state integrity and prevent stale address/setup combinations.
- **Split Business & Personal Steps:** Separated business lookup and premises details from personal contact details to reduce cognitive load and keep each stage scannable.
- **Custom SVG Map vs. Third-Party SDKs:** Built a lightweight custom SVG map for the Bristol premises verification card instead of loading a heavy map SDK, keeping load times fast and dependency-free.
- **Calm Visual Hierarchy:** Used centered stages, `Geist` typography, and a restrained Corgi-inspired palette to keep the multi-step underwriting form approachable and readable.
- **Live Date Picker vs. Fixture Date:** Kept the calendar picker blocking past dates (`19 Dec 2026 -> 18 Dec 2027`) to match real underwriting UX and prevent backdated cover, while noting the brief's `7 December 2026 -> 6 December 2027` dates as illustrative fixtures.
- **Local Simulation & QA Drawer (`Trial Controls`):** Simulated underwriting, quote recalculation, and payment settlement locally—with toggleable failure states—so reviewers can verify resilience with zero backend setup and no real financial charges.
