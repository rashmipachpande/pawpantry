# 03. Wireframes: cart and checkout

Logged-in purchase flow. Source: PRD F1 to F8, P3, E1 to E6. Low-fidelity ASCII wireframes: layout and content only, not final styling (see design_tokens.md and components.md).

## Cart `/cart`
```
| Your cart (3 items)                                          |
| [img] Name · 3 kg           Rs 1,200  [ - 2 + ]  Rs 2,160  [x]|
|       Repeat monthly (5% off)                                |
| ...                                                          |
|--------------------------------------------------------------|
| Banner: Birthday month! 10% off applied for Bruno            |
| Subtotal  Rs 3,000                                           |
| Discount  - Rs 300                                           |
| Total     Rs 2,700           [ Continue to checkout ]        |
```
- Empty: "Your cart is empty" with a Shop link.
- Rows over stock show a warning and block checkout until fixed.
- Totals come from the server; they are shown here as an estimate and recomputed at order time.

## Checkout `/checkout`
```
| Delivery address                         | Order summary          |
| Full name  [        ]                    | items (name, pack, qty)|
| Phone      [        ]                    | Subtotal               |
| Address    [                ]            | Birthday 10% off       |
| City [        ]  Pincode [      ]        | Total                  |
| [ Use my location ]                      |                        |
| Payment: (o) Card ( ) UPI ( ) Cash       | [ Place order ]        |
| Fake pay screen: "Demo payment, no money moves" [Pay]            |
```
- Field errors under each field (pincode must be 6 digits; phone 10 digits).
- "Use my location" fills city and pincode, which stay editable; denied or failed lookup shows a clear message.
- Place order disabled while submitting (no double click). Stock error names the item.

## Order success `/checkout/success`
```
| Order placed!   Order number: PP-1042                         |
| [ View order ]   [ Keep shopping ]                            |
```


> Update 18 Dec 2026: the live layout now follows mockup B (`docs/design/mockups/B-pet-first.html`): dark-green top bar with pet switcher, green accents, cart progress bar, order timeline and admin stats. Fields, labels and behaviour in this wireframe are unchanged.
