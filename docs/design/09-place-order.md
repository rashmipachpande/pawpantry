# 09. Add to cart and place order

Source: PRD "Key flows and business rules", F5, F6. This is the demo's "behind the click" example.

## Add to cart (F5)

1. Browser sends `variantId` and `quantity`.
2. Server checks the session (logged in); if not, reject.
3. Zod: `variantId` is a uuid; `quantity` is a whole number of at least 1.
4. Load the variant with its product; reject if missing, or the product is inactive.
5. Find an existing `cart_items` row for `(user, variant, is_subscription)`.
6. New quantity = existing + requested. Reject with a clear message if it exceeds `variant.stock`.
7. Upsert the row (merge if it exists, otherwise insert).
8. Return the new cart count; the header updates and a toast shows.

Quantity changes in the cart repeat steps 2, 3, 4 and the stock check. Removal checks that the row belongs to the user.

## Place order (F6), one database transaction

Any failure rolls everything back. Steps:

1. Confirm login. Load the user's cart; if empty, stop with "Your cart is empty".
2. Validate input with Zod: `ship_name` (required), `phone` (10 digits), `address_line`, `city` (required), `pincode` (exactly 6 digits), `payment_method` (one of the allowed values). Ignore any price or total sent by the browser.
3. Open a transaction. Read each cart variant (with its product). If a variant or product is gone or inactive, stop and name the item.
4. Check stock for every line; if short, stop and name the item and the quantity available.
5. Work out the birthday flag from the user's pets (Asia/Kolkata month).
6. Re-price every line from the database and apply the discount rule (section 3).
7. Insert the `orders` row with the totals and address.
8. Insert one `order_items` row per line: product name and variant label copied, unit price, quantity, discount percentage.
9. Reduce stock for each variant with a guarded update: `UPDATE product_variants SET stock = stock - :qty WHERE id = :id AND stock >= :qty`. If zero rows change, roll back and report that item as sold out.
10. For each subscription line, insert a `subscriptions` row: status `active`, `discount_pct` 5, `next_date` = today + 1 month.
11. Delete the user's `cart_items`.
12. Commit. Show the success page with the order number.

Payment is fake: the pay screen only confirms the chosen method; nothing is charged or stored beyond the method name.

## Pricing (pricing rules, E4, E5)

All money is integer paise. Prices always come from `product_variants` in the database; the browser never supplies a price.

Per order line:

```
birthdayPct     = 10 if the user has a pet whose birth month == current month (Asia/Kolkata) else 0
subscriptionPct = 5 if the line is a subscription line else 0
discountPct     = max(birthdayPct, subscriptionPct)          // discounts never stack
lineGross       = unit_price_paise * quantity
lineDiscount    = round(lineGross * discountPct / 100)
lineNet         = lineGross - lineDiscount
```

Order:

```
subtotal_paise = sum(lineGross)
discount_paise = sum(lineDiscount)
total_paise    = subtotal_paise - discount_paise
```

- Rounding: round half up, per line, to a whole paisa.
- The birthday discount counts once per order even with several birthday pets (it is a single 10% on each line, not 10% per pet).
- `discount_pct` is saved on each `order_items` row.
- No tax and no shipping fee in v1 (stated in the README).
- Admin price changes affect only future orders; `order_items` keep the price paid.

Worked example: dog food 3 kg at ₹1,200 (120000 paise), quantity 2, birthday month, not a subscription: gross 240000, discount 24000, net 216000.

## Place-order implementation notes (see Place order above)
- Use `prisma.$transaction` with an interactive callback.
- Guarded stock update with `updateMany({ where: { id, stock: { gte: qty } }, data: { stock: { decrement: qty } } })`; if `count === 0`, throw to roll back and return "item sold out".
- Pricing from `lib/pricing.ts` using database rows only.
- Database check `stock >= 0` is a second safety net.
