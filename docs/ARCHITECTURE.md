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

## Deliberate Trade-Offs

- **Live Date Picker vs. Fixture Date:** The calendar picker prevents backdating relative to the current date (`19 Dec 2026 -> 18 Dec 2027`), whereas the brief's checkout fixture uses `7 December 2026 -> 6 December 2027` as illustrative data.
- **Client-Side Demo Persistence:** Underwriting and payment are simulated locally for zero-setup review; no real charges or external underwriting calls occur.
