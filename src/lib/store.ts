import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  COVER_DETAILS,
  TEST_PAYMENT_CARD,
  WILLOW_BAKERY_FIXTURE,
} from "./fixtures";

export type QuoteStatus =
  | "idle"
  | "generating"
  | "ready"
  | "generation_failed"
  | "recalculating"
  | "recalc_failed";

export type PaymentStatus = "idle" | "processing" | "failed" | "succeeded";

export interface ApplicationAnswers {
  businessActivity: string;
  businessName: string;
  premises: string;
  businessAddress: string;
  contactName: string;
  contactEmail: string;
  coverPublicLiability: boolean;
  coverBusinessEquipment: boolean;
  tradingSince: string;
  annualTurnover: string;
  employees: number | null;
  employeesInput: string;
  previousClaims: string;
  equipmentCoverAmount: string;
  coverStartDate: string;
  publicLiabilityLimit?: string;
}

export interface PaymentDetails {
  cardholderName: string;
  cardNumber: string;
  expiry: string;
  cvc: string;
  billingPostcode: string;
}

export interface HearthState {
  currentStep: number;
  answers: ApplicationAnswers;

  quoteStatus: QuoteStatus;
  quoteId: string | null;
  monthlyPrice: number | null;
  previousPrice: number | null;
  quotedEmployees: number | null;
  isPriceStale: boolean;
  isAccepted: boolean;
  quoteError: string | null;

  paymentStatus: PaymentStatus;
  paymentError: string | null;
  paymentDetails: PaymentDetails;
  policyReference: string | null;
  purchasedAt: string | null;

  qaFlags: {
    failGeneration: boolean;
    failRecalculation: boolean;
    failPayment: boolean;
  };

  setCurrentStep: (step: number) => void;
  updateAnswers: (partial: Partial<ApplicationAnswers>) => void;
  autofillWillowBakery: () => void;

  generateInitialQuote: () => Promise<boolean>;
  recalculateQuote: (newEmployeeCount: number) => Promise<boolean>;
  setAccepted: (accepted: boolean) => void;

  updatePaymentDetails: (partial: Partial<PaymentDetails>) => void;
  prefillTestCard: () => void;
  submitPayment: () => Promise<boolean>;

  toggleQaFlag: (flag: keyof HearthState["qaFlags"]) => void;
  resetPrototype: () => void;
}

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function parseNumeric(raw: string | undefined, fallback: number): number {
  const cleaned = Number((raw || "").replace(/[,£\s]/g, "").trim());
  return Number.isFinite(cleaned) && cleaned > 0 ? cleaned : fallback;
}

/**
 * Deterministic monthly rating engine.
 * Preserves the exact Willow Bakery benchmark:
 *   PL (£33) + Equipment £15k (£15) + 2 employees (£17) = £65/mo
 *   PL (£33) + Equipment £15k (£15) + 4 employees (£34) = £82/mo
 */
export function calculateMonthlyQuote(
  answers: ApplicationAnswers,
  employeeOverride?: number
): number {
  const employees = Math.max(
    1,
    employeeOverride ?? answers.employees ?? parseNumeric(answers.employeesInput, 2)
  );

  const plLimit = answers.publicLiabilityLimit || "1000000";
  const plBase = answers.coverPublicLiability
    ? plLimit === "5000000"
      ? 51
      : plLimit === "2000000"
        ? 41
        : 33
    : 0;

  const equipmentValue = parseNumeric(answers.equipmentCoverAmount, 15000);
  const equipmentBase = answers.coverBusinessEquipment
    ? Math.max(5, Math.round(equipmentValue / 1000))
    : 0;

  const employeeRate = answers.coverPublicLiability ? 8.5 : 4;
  const employeeLoading = employees * employeeRate;

  const turnover = parseNumeric(answers.annualTurnover, 180000);
  const turnoverLoading =
    turnover > 250000 ? Math.ceil((turnover - 250000) / 100000) * 5 : 0;

  const subtotal = plBase + equipmentBase + employeeLoading + turnoverLoading;
  const claimsMultiplier = answers.previousClaims === "Yes, 1 or more" ? 1.2 : 1;

  return Math.max(18, Math.round(subtotal * claimsMultiplier));
}

const initialAnswers: ApplicationAnswers = {
  businessActivity: "",
  businessName: "",
  premises: "",
  businessAddress: "",
  contactName: "",
  contactEmail: "",
  coverPublicLiability: true,
  coverBusinessEquipment: true,
  tradingSince: "",
  annualTurnover: "",
  employees: null,
  employeesInput: "",
  previousClaims: "None",
  equipmentCoverAmount: "15000",
  coverStartDate: getTodayIso(),
  publicLiabilityLimit: "1000000",
};

const initialPaymentDetails: PaymentDetails = {
  cardholderName: "",
  cardNumber: "",
  expiry: "",
  cvc: "",
  billingPostcode: "",
};

const delay = (ms: number) => new Promise((res) => setTimeout(res, ms));

export const useHearthStore = create<HearthState>()(
  persist(
    (set, get) => ({
      currentStep: 1,
      answers: initialAnswers,

      quoteStatus: "idle",
      quoteId: null,
      monthlyPrice: null,
      previousPrice: null,
      quotedEmployees: null,
      isPriceStale: false,
      isAccepted: false,
      quoteError: null,

      paymentStatus: "idle",
      paymentError: null,
      paymentDetails: initialPaymentDetails,
      policyReference: null,
      purchasedAt: null,

      qaFlags: {
        failGeneration: false,
        failRecalculation: false,
        failPayment: false,
      },

      setCurrentStep: (step) => set({ currentStep: step }),

      updateAnswers: (partial) =>
        set((state) => ({
          answers: { ...state.answers, ...partial },
          isAccepted: false,
        })),

      autofillWillowBakery: () =>
        set({
          answers: {
            ...WILLOW_BAKERY_FIXTURE,
            employeesInput: String(WILLOW_BAKERY_FIXTURE.employees),
          },
          isAccepted: false,
        }),

      generateInitialQuote: async () => {
        const state = get();
        if (state.quoteStatus === "generating") return false;

        set({ quoteStatus: "generating", quoteError: null });
        await delay(2100);

        if (get().qaFlags.failGeneration) {
          set({
            quoteStatus: "generation_failed",
            quoteError:
              "We couldn't generate your quote right now due to a temporary rating service issue. Your answers are saved, please try again.",
          });
          return false;
        }

        const currentAnswers = get().answers;
        const empCount =
          currentAnswers.employees ?? parseNumeric(currentAnswers.employeesInput, 2);
        const rate = calculateMonthlyQuote(currentAnswers, empCount);

        set((s) => ({
          quoteStatus: "ready",
          quoteId: s.quoteId ?? "QTE-WB-2026",
          monthlyPrice: rate,
          previousPrice: null,
          quotedEmployees: empCount,
          isPriceStale: false,
          isAccepted: false,
          quoteError: null,
        }));
        return true;
      },

      recalculateQuote: async (newEmployeeCount: number) => {
        const state = get();
        if (state.quoteStatus === "recalculating") return false;

        const oldPrice = state.monthlyPrice;

        set((s) => ({
          answers: {
            ...s.answers,
            employees: newEmployeeCount,
            employeesInput: String(newEmployeeCount),
          },
          quoteStatus: "recalculating",
          isAccepted: false,
          quoteError: null,
        }));

        await delay(1200);

        if (get().qaFlags.failRecalculation) {
          set({
            quoteStatus: "recalc_failed",
            isPriceStale: true,
            isAccepted: false,
            quoteError: `Recalculation failed. Your updated count of ${newEmployeeCount} employees is saved, but the previous £${oldPrice ?? 65} price is now out of date. Retry to get your current price before checkout.`,
          });
          return false;
        }

        const newRate = calculateMonthlyQuote(get().answers, newEmployeeCount);

        set({
          quoteStatus: "ready",
          previousPrice: oldPrice !== newRate ? oldPrice : state.previousPrice,
          monthlyPrice: newRate,
          quotedEmployees: newEmployeeCount,
          isPriceStale: false,
          isAccepted: false,
          quoteError: null,
        });
        return true;
      },

      setAccepted: (accepted) => set({ isAccepted: accepted }),

      updatePaymentDetails: (partial) =>
        set((state) => ({
          paymentDetails: { ...state.paymentDetails, ...partial },
        })),

      prefillTestCard: () =>
        set({
          paymentDetails: { ...TEST_PAYMENT_CARD },
        }),

      submitPayment: async () => {
        const state = get();
        if (state.paymentStatus === "processing" || state.policyReference) {
          return false;
        }

        set({ paymentStatus: "processing", paymentError: null });
        await delay(1500);

        if (get().qaFlags.failPayment) {
          set({
            paymentStatus: "failed",
            paymentError: `Payment could not be authorised. Your accepted £${state.monthlyPrice ?? 82}/month quote and card details have been preserved, so you can retry safely with no duplicate charge.`,
          });
          return false;
        }

        set({
          paymentStatus: "succeeded",
          paymentError: null,
          policyReference: COVER_DETAILS.policyReference,
          purchasedAt: new Date().toISOString(),
        });
        return true;
      },

      toggleQaFlag: (flag) =>
        set((state) => ({
          qaFlags: {
            ...state.qaFlags,
            [flag]: !state.qaFlags[flag],
          },
        })),

      resetPrototype: () =>
        set({
          currentStep: 1,
          answers: { ...initialAnswers, coverStartDate: getTodayIso() },
          quoteStatus: "idle",
          quoteId: null,
          monthlyPrice: null,
          previousPrice: null,
          quotedEmployees: null,
          isPriceStale: false,
          isAccepted: false,
          quoteError: null,
          paymentStatus: "idle",
          paymentError: null,
          paymentDetails: initialPaymentDetails,
          policyReference: null,
          purchasedAt: null,
        }),
    }),
    {
      name: "hearth-willow-bakery-storage",
    }
  )
);