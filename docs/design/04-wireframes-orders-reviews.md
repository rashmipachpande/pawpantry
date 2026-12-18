# 04. Wireframes: orders, reviews and account

Logged-in pages other than the cart. Source: PRD F1 to F8, P3, E1 to E6. Low-fidelity ASCII wireframes: layout and content only, not final styling (see design_tokens.md and components.md).

## Orders `/orders` and `/orders/[id]`
```
| My orders                                                    |
| PP-1042  15 Dec 2026  3 items  Rs 2,700  [View]              |
| (empty: "No orders yet")                                     |

| Order PP-1042 · 15 Dec 2026 · Placed                         |
| Name · Pack · Qty · Price paid · Discount %                  |
| Subtotal / Discount / Total                                  |
| Delivery address, phone, payment method                      |
| [ Write a review ] per product                               |
```
- A non-owner, or an id that does not exist, sees the same "Order not found" page.

## Reviews
The review form and list sit on the product page (see 02-wireframes-store.md). From an order detail page, "Write a review" links to that product's review form. Only buyers of the product can post; one review per user per product, editable.

## Pets `/pets`
```
| My pets                                  [ + Add pet ]        |
| [Bruno] Dog · 3 yrs · Adult · 22 kg     [Edit] [Delete] [Diet plan] |
| [Milo]  Cat · 11 yrs · Senior           [Edit] [Delete] [Diet plan] |
| (empty: "Add your first pet to see products that suit them")  |

Add / edit form: Name · Type (dog/cat/bird/fish) · Date of birth · Weight (optional)
```
- Delete asks for confirmation.
- First login with no pets: a prompt to add a pet (see design system).

## Diet helper `/pets/[id]/diet`
```
| Diet plan for Bruno (Dog, Adult, 22 kg)    [ Generate plan ] |
| Loading: "Preparing a plan..."                               |
| Product (pack)        Grams/day   Why                        |
| Adult Dog Kibble 3 kg   300 g     Balanced for adult dogs    |
| [Add to cart] per row                                        |
|--------------------------------------------------------------|
| Check with your vet.                                         |
| (fallback: "The helper is unavailable right now. Try later.")|
```

## Account `/account`
```
| Profile: name, email                                         |
| Active subscriptions                                         |
| Product · Pack · Qty · Next date            [ Cancel ]       |
| (empty: "No active subscriptions")                           |
```

## Signup and login
```
| Sign up: Name · Email · Password (8+ chars) · [Create account]|
| Log in:  Email · Password · [Log in]   one generic error      |
```


> Update 18 Dec 2026: the live layout now follows mockup B (`docs/design/mockups/B-pet-first.html`): dark-green top bar with pet switcher, green accents, cart progress bar, order timeline and admin stats. Fields, labels and behaviour in this wireframe are unchanged.
