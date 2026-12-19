# Hearth — Commercial Insurance Quote & Purchase Prototype

> Deterministic quote-to-policy underwriting UX for small commercial operators — built with Next.js App Router, TypeScript, Tailwind CSS, and Zustand.

- **Live Demo:** https://hearth-nine-alpha.vercel.app
- **Repository:** https://github.com/kelvin101udoh-art/Hearth
- **Verified Reference Run:** Willow Bakery · Quote `QTE-WB-2026` · Policy `DEMO-WB-001`

## Table of Contents

1. Overview & Positioning
2. Core Workflows
3. Pricing & State Invariants
4. Tech Stack
5. Repository & System Architecture
6. QA & Failure Simulation (`Trial Controls`)
7. Deliberate Trade-Offs
8. Getting Started

## Overview & Positioning

Small-business insurance flows frequently break at the exact moment details change: prices go stale, checkboxes stay ticked after edits, or checkout retries risk duplicate policies.

**Hearth** is a high-fidelity commercial insurance prototype focused on **auditable state transitions, recalculation safety, and enterprise document hand-off** for a bakery walkthrough (**Willow Bakery**, 24 Willow Lane, Bristol, BS1 4QA).

## Core Workflows

- **Guided 5-Step Flow:** Industry & activity selection, premises/address verification, contact capture, cover & underwriting inputs, review summary, quote generation, and demo checkout.
- **Draft Certificate Preview:** Modal preview displaying quote reference (`QTE-WB-2026`), policy term, cover limits, excess, and exclusions before purchase.
- **Stripe-Style Checkout:** Test card autofill, duplicate-submission protection, zero-fee instalment summary, and instant issuance.
- **Policy Confirmation (`/policy/[id]`):** Two-column certificate & payment receipt (`DEMO-WB-001`), one-click copy, `.txt` schedule download, print-safe layout, and reset flow.

## Pricing & State Invariants

| Scenario | Employees | Monthly Rate | Annual Total | Fees | Checkout Gate |
| :--- | :---: | :---: | :---: | :---: | :--- |
| Initial quote | 2 | £65/mo | £780/yr | £0 | Requires declaration tick |
| Post-edit recalculation | 4 | £82/mo (+£17) | £984/yr | £0 | Prior acceptance cleared; re-tick required |

- **Cover & Exclusions:** Public Liability up to £1,000,000; Business Equipment £15,000 (£250 excess per claim); **Stock spoilage** explicitly excluded.
- **Modal Cancellation:** Cancelling the employee edit modal leaves saved answers and quote pricing untouched.

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| Framework | Next.js (App Router), React, TypeScript |
| Styling | Tailwind CSS (`@tailwindcss/postcss`), `next/font` (`Geist`) |
| State | Zustand client store & persistence |
| Deployment | Vercel (`hearth-nine-alpha.vercel.app`) |

## Repository & System Architecture

    Hearth/
    ├── docs/
    │   └── ARCHITECTURE.md       # State invariants, failure modes & trade-offs
    ├── public/                   # Static assets
    ├── src/                      # Routes, quote flow, modals, store & QA drawer
    ├── AGENTS.md                 # Agent/contributor conventions
    ├── next.config.ts            # App Router / cache configuration
    └── README.md

    Start (/ -> Step 2) -> Cover & Underwriting (Step 3)
           |
           v
    Quote Review (Step 4: QTE-WB-2026, 2 -> 4 edit, acceptance gate)
           |
           v
    Checkout (Step 5: £82, £0 fees) -> Certificate (/policy/DEMO-WB-001)

## QA & Failure Simulation (`Trial Controls`)

The floating **Trial Controls** drawer lets reviewers verify resilience without backend faults:

- **Quote generation failure:** Retains answers and supports retry without duplicate quotes.
- **Recalculation failure (stale £65):** Flags the prior quote as out-of-date and blocks checkout until retry succeeds.
- **Payment failure (preserve £82):** Keeps the accepted £82 quote and test details intact without issuing a policy.
- **Quick actions:** `Fill Bakery`, `Fill Card`, and `Reset Prototype to Step 1`.

> All failure toggles default to **OFF** with the drawer collapsed for standard walkthroughs.

## Deliberate Trade-Offs

- **Live Calendar vs. Fixture Date:** The date picker prevents backdating relative to the current date (`19 Dec 2026 -> 18 Dec 2027`), whereas the brief's checkout fixture uses `7 December 2026` as illustrative data.
- **Simulated Settlement:** Underwriting and card charges run locally for zero-setup evaluation with no real financial obligation.

## Getting Started

1. Clone and install: `git clone https://github.com/kelvin101udoh-art/Hearth.git`, `cd Hearth`, `npm install`
2. Run locally: `npm run dev` (`http://localhost:3000`)
3. Verify production build: `npm run lint` and `npm run build`
4. Deep dive: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
