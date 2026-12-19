import { z } from "zod";

export const step1Schema = z.object({
  businessActivity: z
    .string()
    .trim()
    .min(3, "Please describe your main business activity."),
});

export const step2Schema = z.object({
  businessName: z.string().trim().min(2, "Enter your business name."),
  premises: z.string().trim().min(3, "Describe your business premises."),
  businessAddress: z.string().trim().min(5, "Enter your full business address."),
  contactName: z.string().trim().min(2, "Enter the primary contact name."),
  contactEmail: z
    .string()
    .trim()
    .email("Enter a valid email address for your quote and documents."),
});

export const step3Schema = z
  .object({
    coverPublicLiability: z.boolean(),
    coverBusinessEquipment: z.boolean(),
  })
  .refine((data) => data.coverPublicLiability && data.coverBusinessEquipment, {
    message:
      "Select both Public Liability and Business Equipment cover to continue with this quote.",
    path: ["coverBusinessEquipment"],
  });

export const employeeCountSchema = z
  .string()
  .trim()
  .min(1, "Enter the number of employees.")
  .refine((val) => /^-?\d+(\.\d+)?$/.test(val), {
    message: "Enter a valid whole number.",
  })
  .refine((val) => Number(val) > 0, {
    message: "Employee count must be a positive whole number.",
  })
  .refine((val) => Number.isInteger(Number(val)), {
    message: "Employee count must be a whole number (no decimals).",
  })
  .refine((val) => val === "2" || val === "4", {
    message:
      "For this demo, enter 2 employees initially (or 4 when correcting your quote).",
  });

export const step4Schema = z.object({
  tradingSince: z
    .string()
    .trim()
    .regex(/^\d{4}$/, "Enter a valid 4-digit year (e.g. 2023)."),
  annualTurnover: z
    .string()
    .trim()
    .min(1, "Enter your estimated annual turnover.")
    .refine((val) => Number(val.replace(/[,£\s]/g, "")) >= 1000, {
      message: "Annual turnover must be at least £1,000.",
    }),
  employeesInput: employeeCountSchema,
  previousClaims: z.string().trim().min(1, "Select your claims history."),
  equipmentCoverAmount: z.string().trim().min(1, "Equipment cover amount is required."),
  coverStartDate: z.string().trim().min(1, "Select a cover start date."),
});

export const checkoutSchema = z.object({
  cardholderName: z.string().trim().min(2, "Enter the name on the card."),
  cardNumber: z
    .string()
    .trim()
    .refine((val) => val.replace(/\s/g, "").length >= 16, {
      message: "Enter a valid 16-digit test card number.",
    }),
  expiry: z
    .string()
    .trim()
    .regex(/^\d{2}\/\d{2}$/, "Use MM/YY format."),
  cvc: z
    .string()
    .trim()
    .regex(/^\d{3,4}$/, "Enter a 3 or 4 digit CVC."),
  billingPostcode: z.string().trim().min(3, "Enter your billing postcode."),
});