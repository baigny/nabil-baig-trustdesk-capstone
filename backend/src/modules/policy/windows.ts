import {
  POLICY_TIME_ZONE,
  RETURN_WINDOW_DAYS,
  STANDARD_WARRANTY_MONTHS,
  GOLD_WARRANTY_MONTHS,
} from "./constants.js";

const calendar = new Intl.DateTimeFormat("sv-SE", {
  timeZone: POLICY_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
export type PolicyDates = {
  ticket: { created_at: Date };
  order: { delivered_at: Date | null; eligible_return_until: Date | null };
};

function warrantyDeadline(delivery: Date, months: number) {
  // Clamp anniversaries to the last day of shorter months.
  const expiry = new Date(delivery);
  expiry.setUTCMonth(delivery.getUTCMonth() + months + 1, 0);
  expiry.setUTCDate(Math.min(delivery.getUTCDate(), expiry.getUTCDate()));
  return expiry.getTime();
}

export function getPolicyWindows(
  ticket: PolicyDates["ticket"],
  order: PolicyDates["order"],
) {
  // Compare the ticket's local calendar day to PostgreSQL DATE values at UTC midnight.
  const day = Date.parse(calendar.format(ticket.created_at));
  const delivery = order.delivered_at;
  if (!delivery || day < delivery.getTime()) return null;
  const returnDeadline = new Date(delivery);
  returnDeadline.setUTCDate(delivery.getUTCDate() + RETURN_WINDOW_DAYS);
  return {
    returnOpen:
      order.eligible_return_until === null
        ? null
        : day <=
          Math.min(
            returnDeadline.getTime(),
            order.eligible_return_until.getTime(),
          ),
    standardWarrantyOpen:
      day <= warrantyDeadline(delivery, STANDARD_WARRANTY_MONTHS),
    extendedWarrantyOpen:
      day <= warrantyDeadline(delivery, GOLD_WARRANTY_MONTHS),
  };
}
