// KB-REFUND-001 and KB-WARRANTY-001. Change with the corresponding policy documents.
export const RETURN_WINDOW_DAYS = 7;
export const STANDARD_WARRANTY_MONTHS = 12;
export const GOLD_WARRANTY_MONTHS = 18;
export const MIN_ACCESSORY_PRICE_INR = 3000;
export const POLICY_TIME_ZONE = "Asia/Kolkata";
export const ELECTRONIC_CATEGORIES = new Set([
  "audio",
  "tablet",
  "camera",
  "wearable",
  "electronics",
]);
export const DIGITAL_CATEGORIES = new Set([
  "software",
  "software_license",
  "download",
  "downloadable",
  "gift_card",
]);
export const PHYSICAL_CATEGORIES = new Set([
  ...ELECTRONIC_CATEGORIES,
  "accessory",
  "physical",
]);
