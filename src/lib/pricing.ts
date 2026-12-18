// Pure pricing rules (docs/design/09-place-order.md). Money is integer paise.
export const BIRTHDAY_PCT = 10;
export const SUBSCRIPTION_PCT = 5;

export type PriceLineInput = { unitPricePaise: number; quantity: number; isSubscription: boolean };

/** Discounts never stack: the larger of birthday and subscription applies per line. */
export function discountPct(isSubscription: boolean, birthdayMonth: boolean): number {
  return Math.max(birthdayMonth ? BIRTHDAY_PCT : 0, isSubscription ? SUBSCRIPTION_PCT : 0);
}

export function priceLine(line: PriceLineInput, birthdayMonth: boolean) {
  const pct = discountPct(line.isSubscription, birthdayMonth);
  const gross = line.unitPricePaise * line.quantity;
  const discount = Math.round((gross * pct) / 100); // round half up (values are non-negative)
  return { pct, gross, discount, net: gross - discount };
}

export function priceOrder(lines: PriceLineInput[], birthdayMonth: boolean) {
  const priced = lines.map((l) => priceLine(l, birthdayMonth));
  const subtotal = priced.reduce((s, l) => s + l.gross, 0);
  const discount = priced.reduce((s, l) => s + l.discount, 0);
  return { lines: priced, subtotal, discount, total: subtotal - discount };
}

/** Extra 3: what to tell the shopper about discounts in the cart. Uses the rules above; changes no price. */
export function discountHint(order: { discount: number }, anyRepeat: boolean): { kind: "saving"; savedPaise: number } | { kind: "tip" } | null {
  if (order.discount > 0) return { kind: "saving", savedPaise: order.discount };
  return anyRepeat ? null : { kind: "tip" };
}
