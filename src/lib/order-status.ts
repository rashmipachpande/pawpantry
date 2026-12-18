// Extra 10: order status moves one step forward only: placed > packed > shipped.
export const ORDER_STEPS = ["placed", "packed", "shipped"] as const;
export type OrderStatusName = (typeof ORDER_STEPS)[number];

/** The only status an order may move to next, or null when it is already shipped. */
export function nextStatus(current: string): OrderStatusName | null {
  const i = ORDER_STEPS.indexOf(current as OrderStatusName);
  return i >= 0 && i < ORDER_STEPS.length - 1 ? ORDER_STEPS[i + 1] : null;
}
