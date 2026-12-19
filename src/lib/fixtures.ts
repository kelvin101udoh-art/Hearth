export const WILLOW_BAKERY_FIXTURE = {
  businessName: "Willow Bakery",
  businessActivity: "Retail bakery selling bread, cakes and pastries",
  premises: "One leased shop with equipment kept on site",
  businessAddress: "24 Willow Lane, Bristol, BS1 4QA",
  contactName: "Alex Morgan",
  contactEmail: "alex@willowbakery.example",
  tradingSince: "2023",
  annualTurnover: "180000",
  employees: 2,
  previousClaims: "None",
  coverPublicLiability: true,
  coverBusinessEquipment: true,
  equipmentCoverAmount: "15000",
  coverStartDate: "2026-12-07",
} as const;

export const COVER_DETAILS = {
  publicLiabilityLimit: "Up to £1,000,000",
  businessEquipmentLimit: "£15,000",
  equipmentExcess: "£250 per equipment claim",
  exclusion: "Stock spoilage",
  startDateLabel: "7 December 2026",
  endDateLabel: "6 December 2027",
  policyReference: "DEMO-WB-001",
} as const;

export const RATING_TABLE: Record<number, number> = {
  2: 65,
  4: 82,
};

export const TEST_PAYMENT_CARD = {
  cardholderName: "Alex Morgan",
  cardNumber: "4242 4242 4242 4242",
  expiry: "12/28",
  cvc: "424",
  billingPostcode: "BS1 4QA",
} as const;

export function getMonthlyRate(employees: number): number | null {
  return RATING_TABLE[employees] ?? null;
}