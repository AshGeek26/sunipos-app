export const BUSINESS_CATEGORIES = [
  "Restaurant",
  "Retail Shop",
  "Grocery Store",
  "Pharmacy",
  "Salon & Barbershop",
  "Electronics",
  "Clothing & Fashion",
  "Hardware Store",
  "Fuel Station",
  "School & Education",
  "Health & Fitness",
  "Transportation",
  "Food & Beverages",
  "Professional Services",
  "Other",
] as const;

export type BusinessCategory = (typeof BUSINESS_CATEGORIES)[number];
