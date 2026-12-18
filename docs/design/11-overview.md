# 11. Overview

PawPantry is a web store for dog, cat, bird and fish owners. Shoppers add their pets, see which products suit each pet ("Good for [pet name]"), and buy. Food comes in 1 kg, 3 kg and 10 kg packs, each with its own price and stock. An admin manages products and sees all orders. Payment is fake.

## Scope by priority

| Priority | Items |
| --- | --- |
| Must (P0) | F1 to F8 core features; P1 to P5 PawPantry rules; 30+ seed products |
| Should (P1) | E1 roles and private pages; E2 reviews, ratings and AI summary; E3 AI diet helper |
| Should (P2) | E4 pet birthday offer; E5 subscribe and save |
| Could (P3) | E6 use my location; polish items |
| Out of scope | Real payments, email or SMS, delivery tracking, multiple saved addresses, coupons, wishlists, multi-language |

## Roles

| Role | Can do | Cannot do |
| --- | --- | --- |
| Visitor | Browse, search, filter, read reviews, sign up, log in | Cart, checkout, orders, pets, reviews, admin |
| Shopper (`user`) | Everything a visitor can, plus pets, cart, checkout, own orders, reviews, subscriptions, diet helper | Admin pages, other users' orders |
| Admin (`admin`) | Add and edit products and packs, set price and stock, view all orders, run renewals | Be created from public sign-up |

## Map of the design files

| Topic | File |
| --- | --- |
| Who does what, step by step | 01-user-journeys.md |
| Screens | 02 to 05 wireframes |
| Loading, empty, error, not found | 06-ui-states.md |
| Accessibility and mobile | 07-accessibility.md |
| Auth, roles, validation, secrets | 08-security-policies.md |
| Add to cart, place order, pricing | 09-place-order.md |
| Folder layout, seed, deploy | 10-project-structure.md |
| Tables | data_model.md |
| Routes | sitemap_urls.md |
| Server actions and AI contracts | api_spec.md |
| Stack and request flow | architecture.md |
| Colours, type, spacing | design_tokens.md, design-tokens.css |
| Components | components.md |
| Why each choice was made | `decisions.md` (project root) |

# Business rules

The rules below are enforced on the server.

## Life stage (P2)

Life stage is derived from pet type and age, using one config file (`lib/config/life-stage.ts` in the app). Age is whole years completed on today's date in Asia/Kolkata.

| Pet type | Young | Adult | Senior |
| --- | --- | --- | --- |
| Dog | age < 1 | 1 <= age <= 7 | age > 7 |
| Cat | age < 1 | 1 <= age <= 10 | age > 10 |
| Bird | age < 1 | 1 <= age <= 8 | age > 8 |
| Fish | age < 1 | 1 <= age <= 5 | age > 5 |

Config shape: `{ dog: { adultFrom: 1, seniorAfter: 7 }, cat: { adultFrom: 1, seniorAfter: 10 }, bird: { adultFrom: 1, seniorAfter: 8 }, fish: { adultFrom: 1, seniorAfter: 5 } }`.

Boundary decision: "1 to 7 years" means a dog that has completed 7 years but not 8 is still adult; senior starts at age 8 (whole years), matching "over 7 years".

## "Good for" match (P3)

A product matches a pet when:

```
product.pet_type == pet.type
AND (product.life_stage == pet.life_stage OR product.life_stage == 'all')
```

- Tag text: "Good for Bruno, Milo" (matching pets of the logged-in user, in name order).
- Visitors and users with no pets see no tag.
- "Good for my pets" filter: keep products matching at least one of the user's pets.

## Reviews (E2)

- Eligible reviewer: logged in and has an `order_items` row for any variant of the product in one of their own orders.
- One review per user per product; posting again edits it.
- After a create or edit, if the product now has 3 or more reviews, call the AI to regenerate the summary (see architecture doc). On failure keep the old summary.
- Average rating and review count are computed from the `reviews` table.

## Subscriptions (E5)

- Product page offers "Repeat every month and save 5%" for the chosen pack.
- Cart line with `is_subscription = true` is priced at 95% (subject to the non-stacking rule).
- Account page lists `active` subscriptions; cancel sets status to `cancelled` (owner only).
- Admin "run due renewals": for each active subscription with `next_date <= today`, create an order for the subscriber (stock check and guarded update as in section 5, reusing the user's latest order address), then move `next_date` forward one month. If stock is short, skip that subscription and report it.

## PRD decisions assumed (confirm before building)

| Decision | Status |
| --- | --- |
| Currency is INR, no tax or shipping | Assumed as written |
| Pets store date of birth; weight optional | Assumed as written |
| Life-stage thresholds as in section 1 | Assumed as written; boundary clarified above |
| Only buyers can review | Assumed as written |
| Discounts do not stack; larger wins per line | Assumed as written |
| Admins are seeded, never created by public sign-up | Assumed as written |
| Product images are pasted URLs | Assumed as written |
| Gemini is the AI provider; model name in `GEMINI_MODEL` | Assumed as written |

## Open points to settle in review

- Allowed `payment_method` values: proposing `card`, `upi`, `cod`.
- Renewal orders reuse the subscriber's most recent order address (no saved addresses in v1).
- Phone format: 10 digits, Indian mobile.


## Update 18 Dec 2026
Look and layout follow mockup B (Pet-First). Features in this overview are unchanged. Added: the 10 extras and Favourites listed in the README.
