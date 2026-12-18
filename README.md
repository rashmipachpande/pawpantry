# PawPantry

A web store for dog, cat, bird and fish owners. Shoppers add their pets, see a **"Good for [pet name]"** tag on every product that suits each pet, and buy. Built from an empty folder with Claude Code for the Masai evaluation.

**Live site:** https://pawpantry-phi.vercel.app (public, no passcode, works in a private window)
**Repository:** https://github.com/rashmipachpande/pawpantry

## Demo logins (seeded, throwaway)

| Role | Email | Password |
| --- | --- | --- |
| Shopper (has pets Bruno and Milo; Bruno's birthday is this month) | `asha@pawpantry.test` | `Shopper@12345` |
| Admin | `admin@pawpantry.test` | `Admin@12345` |

Admins cannot be created from the sign-up form; the admin account is seeded in the database.

## Tech stack

| Layer | Choice |
| --- | --- |
| App | Next.js 16 (App Router) with TypeScript |
| Styling | Tailwind CSS 4 (tokens in `docs/design/design-tokens.css`) |
| Database | PostgreSQL on Supabase, used only as a database |
| Data access | Prisma 7 (schema in `prisma/schema.prisma`) |
| Auth | Own email and password: bcrypt hash plus a signed httpOnly cookie (`jose`); role stored in `users.role` and read from the database on every request |
| Validation | Zod, on the server for every write |
| AI | Google Gemini (`gemini-3.1-flash-lite`, name kept in `GEMINI_MODEL`), called only from server code |
| Hosting | Vercel (auto-deploys from `main`) and Supabase |

## Database

Ten tables: `users`, `pets`, `products`, `product_variants`, `cart_items`, `orders`, `order_items`, `reviews`, `review_summaries`, `subscriptions`. Money is stored as integer paise. Food has 1 kg, 3 kg and 10 kg variants, each with its own price and stock; cart lines, order lines and stock all point at the variant. Order lines copy the product name, pack and price at purchase time, so later price edits never change history. Row-level security is switched on for every table (with no policies) so the public Supabase API key can read nothing; the app connects with its own server-side connection. Full design: [`docs/design/data_model.md`](docs/design/data_model.md).

## What is built

**Core features (F1 to F8):** sign up and log in; product list from the database (34 seeded products); search, filters (pet type, life stage, category) and price sort that live in the URL; product page with pack-size selector; cart; checkout with a fake payment; order history and order detail; admin area for products, pack sizes, stock and all orders.

**PawPantry rules (P1 to P5):** pet type and life stage on every product; pet profiles with date of birth (life stage is worked out from type and age in one config file, `src/lib/life-stage.ts`); the "Good for" tag and a "Good for my pets" filter; pack sizes; seed data (12 food, 8 toys, 5 grooming, 5 health, safe to run twice with `npm run seed`).

**Extras beyond the minimum (E1 to E6), all built:**

| ID | Extra |
| --- | --- |
| E1 | Roles and private pages: every admin page and admin action checks the role on the server; orders are always fetched by order id and user id together |
| E2 | Reviews and ratings (buyers only, one per product, editable) with an AI "Customers say" summary from 3 reviews, labelled "AI-generated from customer reviews" |
| E3 | AI diet helper: grams per day from real in-stock PawPantry products, always ends with "Check with your vet" |
| E4 | Pet birthday offer: 10% off automatically in the pet's birthday month (Asia/Kolkata), once per order |
| E5 | Subscribe and save: 5% off, subscriptions listed on the account page with cancel, and an admin "run due renewals" button |
| E6 | "Use my location" on checkout fills city and pincode (OpenStreetMap lookup), still editable |

**Redesign and 10 extras (added 18 Dec 2026, look and layout only for the brief features):** the store uses the "Pet-First" design (mockup B in `docs/design/mockups/`): dark-green top bar, a pet switcher (remembered), a "Shopping for [pet]" banner and a floating animated pet character that smiles and twirls on hover or tap. Checkout, My pets, Diet plan, Account, Log in and Sign up were also re-laid out in the same style (cards, steps bar, pet faces). Brief features and the six ideas behave as before. Added:

| # | Extra |
| --- | --- |
| X0 | Every product card in the list has a pack picker, − quantity + and Add to cart (the product page has the same) |
| X1 | Product photo zoom (hover or tap) and a "You may also like" row (similar, in stock) |
| X2 | "Why this fits" explanation next to the Good-for tag |
| X3 | Cart message: the saving applied, or a tip to repeat monthly for 5% off |
| X4 | Stock labels: "Low stock · only N left", "Out of stock · back soon" |
| X5 | Dark mode toggle (remembered in the browser) |
| X6 | Admin dashboard: orders and revenue today, 7-day chart |
| X7 | AI "Ask about this product" (login required, 200 characters, fallback if the AI is down) |
| X8 | Home shows "Picked for [selected pet]" |
| X9 | "Order again" on an order (skips sold-out packs and says so) |
| X10 | Order timeline Placed > Packed > Shipped; admin moves it one step at a time |
| Wishlist | Wishlist: heart on cards and product page, `/favorites` page (the Wishlist) (approved exception to the "no wishlist" rule) |

Discounts never stack: for each order line the larger of the birthday (10%) and subscription (5%) discount applies, and the percentage is stored on the order item.

## How it is kept safe

- Passwords are bcrypt hashes; the session cookie is httpOnly, signed and `secure` in production.
- Every protected page and every write re-checks the session, role and ownership on the server; hiding a button is never enough.
- Prices always come from the database; the browser's prices are ignored.
- Placing an order is one database transaction with a guarded stock update (`stock = stock - qty` only where `stock >= qty`), so the last unit cannot be sold twice.
- AI keys stay in server environment variables. Review text is passed to the model as data, never as instructions, and every AI answer is validated before it is stored or shown. If the AI is down the store still works.
- No secrets are in the repository; `.env` is git-ignored and `.env.example` holds fake values.

## Tests (run as a script against the live URL)

All 14 tests in the PRD were run against https://pawpantry-phi.vercel.app by a script (`scripts/live-test.cjs`) that logs in, uses the real add-to-cart, review and diet-helper actions and posts the real forms: 25 checks, all passed. The builder still re-checks them by hand in a private window before the demo. The most important ten, including the wrong-use cases:

| # | Type | Test | Expected | Result |
| --- | --- | --- | --- | --- |
| 1 | Normal | Shopper with pets Bruno (dog) and Milo (senior cat) opens the product list | Matching products show "Good for Bruno" / "Good for Milo" | **Pass** |
| 2 | Normal | Look at a food product's packs | 1 kg ₹380, 3 kg ₹1,026, 10 kg ₹3,040 (price changes with the pack) | **Pass** |
| 3 | Normal | Add 1 unit of a 3 kg pack and check out | Order in history; that pack's stock went 25 to 24 | **Pass** |
| 4 | Normal | Admin adds a new product | It appears in the store list at once | **Pass** |
| 5 | Wrong use | Open checkout with an empty cart | Blocked (sent back to the cart) | **Pass** |
| 6 | Wrong use | Add more than the available stock | Rejected: "Only 25 in stock" | **Pass** |
| 7 | Wrong use | Normal user opens `/admin` and calls the admin save action | Blocked (not found / "Not allowed"); nothing created | **Pass** |
| 8 | Wrong use | User B opens user A's order by its id | Not found; nothing shown | **Pass** |
| 9 | Wrong use | Logged-out visitor opens `/cart` | Redirected to `/login?next=/cart` | **Pass** |
| 10 | Wrong use | Sign up with an email that already exists | Rejected with a message | **Pass** |
| 11 | Wrong use | Send a changed price (and total) from the browser at checkout | Ignored; database price used (₹1,026 less 10%) | **Pass** |
| 12 | Extras | Third review on a product, then a fourth | "Customers say" box appears with the AI label, then updates (also: reviewing without buying is rejected) | **Pass** |
| 13 | Extras | Pet with a birthday this month | 10% off applied automatically and recorded on the order item | **Pass** |
| 14 | Extras | Diet helper for Bruno | Only real, in-stock, matching packs with grams per day, ends with "Check with your vet" | **Pass** |

Extra checks for the redesign and X1 to X10 (zoom, why-fits, you-may-like, cart hint, order again with a sold-out pack, admin stats, admin status steps) are in `scripts/e2e.mjs`.

Not covered by the script (try by hand): the browser's location permission prompt for "Use my location", and how pages look on a phone.

## Out of scope (stated up front)

Real payments, email or SMS, delivery tracking, multiple saved addresses, coupons, multi-language (Wishlist were added later at the user's request). There is **no tax and no shipping fee** in this first version. Prices are in Indian rupees. Product images are real openly licensed photos stored in `public/products/` (credits in `docs/image-credits.md`); admins paste an image URL (no uploads).

## Run it locally

```bash
npm install
cp .env.example .env        # fill in DATABASE_URL, DIRECT_URL, SESSION_SECRET, GEMINI_API_KEY, GEMINI_MODEL
npx prisma migrate deploy   # create the tables
npm run seed                # safe to run twice
npm run dev
```

## Project files

| File | Purpose |
| --- | --- |
| `PawPantry PRD.md` | Requirements |
| `PLAN.md`, `TODO.md` | Build plan and task list with every phase ticked |
| `CLAUDE.md` | Rules and conventions for Claude Code sessions |
| `decisions.md` | Every decision, who made it and why |
| `AUDIT_LOG.md` | Log of every change made by Claude |
| `docs/design/` | Design: data model, wireframes, business rules, API spec, tokens |
| `logs/` | Claude Code session log (converted from the saved transcript, secrets redacted) |
