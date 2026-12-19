import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  COVER_DETAILS,
  TEST_PAYMENT_CARD,
  WILLOW_BAKERY_FIXTURE,
  getMonthlyRate,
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
  coverStartDate: "2026-12-07",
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
        await delay(1400);

        if (get().qaFlags.failGeneration) {
          set({
            quoteStatus: "generation_failed",
            quoteError:
              "We couldn't generate your quote right now due to a temporary rating service issue. Your answers are saved—please try again.",
          });
          return false;
        }

        const empCount = get().answers.employees ?? 2;
        const rate = getMonthlyRate(empCount) ?? 65;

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
            quoteError:
              "Recalculation failed. Your updated count of 4 employees is saved, but the previous £65 price is now out of date. Retry to get your current price before checkout.",
          });
          return false;
        }

        const newRate = getMonthlyRate(newEmployeeCount) ?? 82;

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
            paymentError:
              "Payment could not be authorised. Your accepted £82/month quote and card details have been preserved—you can retry safely with no duplicate charge.",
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
        }),
    }),
    {
      name: "hearth-willow-bakery-storage",
    }
  )
);