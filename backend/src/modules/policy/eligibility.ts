import {
  MIN_ACCESSORY_PRICE_INR,
  ELECTRONIC_CATEGORIES,
  DIGITAL_CATEGORIES,
  PHYSICAL_CATEGORIES,
} from "./constants.js";
import type { OrderItem } from "../orders/item.js";
import { getPolicyWindows, type PolicyDates } from "./windows.js";
export type PolicyContext = PolicyDates & { item: OrderItem; tier: string };
type ReturnCondition =
  | "unused"
  | "defective"
  | "damaged_on_arrival"
  | "not_as_described"
  | "other"
  | "unknown";
// Recommendations only. No refund or replacement is executed here.
export function evaluateReturn(
  { ticket, order, item, tier }: PolicyContext,
  condition: ReturnCondition,
) {
  if (item.final_sale || DIGITAL_CATEGORIES.has(item.category))
    return "restricted";
  if (!PHYSICAL_CATEGORIES.has(item.category)) return "manual_review";
  const windows = getPolicyWindows(ticket, order);
  if (!windows) return "not_delivered";
  if (windows.returnOpen === null || condition === "unknown")
    return "manual_review";
  if (!windows.returnOpen)
    return tier === "gold" ? "goodwill_review" : "expired";
  if (condition === "other") return "condition_excluded";
  return condition === "damaged_on_arrival" || condition === "defective"
    ? "replacement_or_refund_review"
    : "return_review";
}

type WarrantyIssue =
  | "safety"
  | "manufacturing_defect"
  | "accident"
  | "misuse"
  | "wear"
  | "unknown";
export function evaluateWarranty(
  { ticket, order, item, tier }: PolicyContext,
  issue: WarrantyIssue,
  unitPriceInr?: number,
) {
  if (issue === "safety") return "urgent_specialist";
  if (DIGITAL_CATEGORIES.has(item.category)) return "excluded";
  const windows = getPolicyWindows(ticket, order);
  if (!windows) return "not_delivered";
  const isAccessory = item.category === "accessory";
  if (!ELECTRONIC_CATEGORIES.has(item.category) && !isAccessory)
    return "manual_review";
  if (issue === "unknown") return "manual_review";
  if (issue !== "manufacturing_defect") return "excluded";
  if (windows.standardWarrantyOpen) return "warranty_review";
  if (tier !== "gold" || item.final_sale || !windows.extendedWarrantyOpen)
    return "expired";
  if (isAccessory) {
    if (
      unitPriceInr === undefined ||
      !Number.isFinite(unitPriceInr) ||
      unitPriceInr < 0
    )
      return "manual_review";
    if (unitPriceInr < MIN_ACCESSORY_PRICE_INR) return "expired";
  }
  return "extended_warranty_review";
}
