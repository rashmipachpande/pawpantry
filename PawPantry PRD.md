# PawPantry PRD

Dec 15, 2026 

## Overview

PawPantry is a web store for dog, cat, bird and fish owners: shoppers add their pets, see which products suit each pet, and buy. It is built from an empty folder with Claude Code for the Masai evaluation. Submission closes Fri 18 Dec 2026, 8:00 PM; the demo is Sat 19 Dec 2026 (2:00 to 4:00 PM slot, 6 minutes demo plus 6 minutes questions).

**Goals**

- Meet all four "Done when" conditions of the brief, on the live URL.
- Ship every optional idea that fits the time, in priority order (see Scope).
- Keep the system simple enough that the builder can explain every click, table and decision.

**Success criteria**

| Criterion | Measure |
| --- | --- |
| Core flow works live | A new user signs up, adds a pet, sees "Good for" tags, picks a pack size, checks out, and the order appears in history |
| Stock is correct | After an order, stock of that pack size drops by the quantity ordered |
| Admin works | An admin adds a product and it appears in the store immediately |
| Security holds | Non-admins and logged-out visitors are blocked from private pages and other users' orders |
| Delivered on time | Public repo with CLAUDE.md, PLAN.md, logs/, README.md pushed before the deadline; app opens in a private window |
| Demo-ready | 6-minute script rehearsed; shopper and admin logins and seed data ready |

## Users and roles

Three kinds of visitor use the store. The role is stored in the database (`users.role`: `user` or `admin`) and checked on the server for every protected page and action.

| Role | Can do | Cannot do |
| --- | --- | --- |
| Visitor (logged out) | Browse, search, filter, open product pages, read reviews, sign up, log in | Use cart, checkout, orders, pets, reviews, admin |
| Shopper (`user`) | Everything a visitor can, plus manage pet profiles, cart, checkout, own orders, reviews, subscriptions, AI diet helper | Open admin pages, see another user's orders |
| Admin (`admin`) | Add and edit products and pack sizes, set price and stock, view all orders | Be created from the public sign-up form (admins are seeded or promoted in the database) |

## Scope and priorities

Build in this order. Do not start a lower priority until the one above works on the live URL.

| Priority | Items | Notes |
| --- | --- | --- |
| Must (P0) | F1 to F8 core features; P1 to P5 PawPantry rules; 30+ seed products | Required by the brief |
| Should (P1) | E1 Roles and private pages; E2 Reviews, ratings and AI summary; E3 AI diet helper | Highest value for the score, and E1 is mostly security work |
| Should (P2) | E4 Pet birthday offer; E5 Subscribe and save | Both change pricing, so build after checkout is stable |
| Could (P3) | E6 Use my location; polish items (low-stock badges, similar products, admin dashboard cards) | Only if time remains |
| Out of scope | Real payments, email or SMS, delivery tracking, multiple saved addresses, coupons, wishlists, multi-language | Say so in the README |

## Tech stack

One Next.js project holds pages and server code, with PostgreSQL as the database, so there is one URL to deploy and one place to explain.

| Layer | Choice | Why |
| --- | --- | --- |
| App framework | Next.js (App Router) with TypeScript | Pages and server code in one project; strong Claude Code support |
| Styling | Tailwind CSS (shadcn/ui components optional) | Fast, consistent design |
| Database | PostgreSQL on Supabase, used only as a database (Neon is an equal alternative) | Real transactions for stock, foreign keys, visual table editor for the demo |
| Data access | Prisma | Schema file doubles as documentation of every table |
| Auth | Own email and password login: bcrypt hash plus signed httpOnly session cookie | Few moving parts; every step is explainable |
| Validation | Zod | One place to reject bad input on the server |
| AI | Google Gemini API (a Flash model, name kept in GEMINI\_MODEL), called only from server code | Diet helper and review summary; key never reaches the browser |
| Images | Image URLs stored in the products table | No storage setup; admin pastes a URL |
| Hosting | Vercel (app) and Supabase (database) | Push to GitHub, auto-deploy, secrets in the dashboard |

**Secrets (environment variables only, never in the repo or logs)**

- `DATABASE_URL`: database connection string
- `SESSION_SECRET`: signs the login cookie
- `GEMINI_API_KEY`: AI features

Commit a `.env.example` with fake values and keep `.env` in `.gitignore`.

**Assumptions:** prices are in Indian rupees (₹), stored as integer paise; dates use the Asia/Kolkata time zone.

## Core requirements (F1 to F8)

| ID | Feature | Requirements | Acceptance criteria |
| --- | --- | --- | --- |
| F1 | Sign up and log in | Name, email, password (minimum 8 characters). Password stored as a bcrypt hash. Login sets a signed httpOnly cookie; logout clears it. New accounts get role `user`. | Duplicate email is rejected. Wrong password shows one generic error. Session survives a page refresh. |
| F2 | Product list | Grid of active products loaded from the database: image, name, pet type, category, "from ₹X" (lowest pack price), stock status. | 30+ products render from the database; nothing hardcoded in the page. |
| F3 | Search and filter | Text search on name; filters for pet type, life stage, category; sort by price. Filters combine and live in the URL query. | Filtering for "cat" plus "senior" plus "food" returns only those products. Empty result shows a friendly message. |
| F4 | Product page | Image, description, pet type, life stage, category, pack-size selector (price and stock change on selection), quantity, add to cart. Non-food items have one default variant. | Picking 3 kg instead of 1 kg changes the displayed price. Out-of-stock pack size is disabled. |
| F5 | Cart | Saved in `cart_items` per user. Add (same variant merges), change quantity, remove. Totals calculated on the server from database prices. | Cart survives logout and login. Quantity above stock is rejected. A user never sees another user's cart. |
| F6 | Checkout (fake payment) | Address form (name, phone, address line, city, 6-digit pincode), payment method choice and a fake pay screen. No card data stored. Places the order in one transaction (see Key flows). | Empty cart is blocked. Invalid pincode is rejected. Success page shows the order number. |
| F7 | Order history | List of the user's orders (newest first) and a detail page with items, pack sizes, prices paid, discounts, address. | Only the owner can open an order. Prices shown are the prices at purchase time. |
| F8 | Admin page | Admin-only area to add and edit products and their pack sizes (price, stock), deactivate products, and view all orders with customer and items. | A new product added by the admin appears in the store at once. A normal user typing the admin URL is blocked. |

## PawPantry-specific requirements (P1 to P5)

**P1. Pet type and life stage on every product.** `pet_type` is one of dog, cat, bird, fish. `life_stage` is one of young, adult, senior, or all (for items that suit any stage, such as most toys). The admin form requires both.

**P2. Pet profiles.** A shopper can add, edit and delete pets with name, type and date of birth (age is shown and calculated from it, which also powers the birthday offer). Weight in kg is optional and helps the diet helper. A pet's life stage is derived from type and age using the table below, kept in one config file so it is easy to change.

| Pet type | Young | Adult | Senior |
| --- | --- | --- | --- |
| Dog | under 1 year | 1 to 7 years | over 7 years |
| Cat | under 1 year | 1 to 10 years | over 10 years |
| Bird | under 1 year | 1 to 8 years | over 8 years |
| Fish | under 1 year | 1 to 5 years | over 5 years |

**P3. "Good for \[pet name\]" tag.** A product matches a pet when `product.pet_type = pet.type` and (`product.life_stage = pet.life_stage` or `product.life_stage = all`). Show the tag on product cards and product pages for each matching pet of the logged-in user (for example "Good for Bruno, Milo"). Visitors with no pets see no tag. Add a "Good for my pets" filter.

**P4. Pack sizes.** Food products have variants of 1 kg, 3 kg and 10 kg, each with its own price and stock. Other products have one default variant. Cart lines, order lines and stock all refer to the variant, never only the product.

**P5. Seed data (minimum 30 products).** Each product has name, pet type, life stage, category, price and image. Seed script is safe to run twice.

| Category | Count | Coverage |
| --- | --- | --- |
| Food | 12 | At least 3 per pet type; several life stages; each with 1, 3 and 10 kg packs |
| Toys | 8 | At least 2 per pet type |
| Grooming | 5 | Dog, cat and bird items |
| Health | 5 | Supplements, flea and tick care, water conditioners for fish |

Also seed one admin, one shopper with two pets (one with a birthday this month), and a few reviews.

## Extra features (E1 to E6)

| ID | Feature | Rules | Done when |
| --- | --- | --- | --- |
| E1 | Roles and private pages | Role saved in `users.role`. Every admin page and admin action checks the role on the server. `/cart`, `/checkout`, `/orders`, `/pets`, `/account` redirect logged-out visitors to `/login`. Orders are always fetched by order id and user id together; a non-owner gets "not found". | Typing `/admin` as a normal user is blocked. Changing the order id in the URL shows nothing from another user. Logged-out visit to `/cart` lands on login. |
| E2 | Reviews, ratings and AI summary | Logged-in buyers (users with that product in a past order) rate 1 to 5 and write a review; one review per user per product, editable. Page shows average rating and review count. With 3 or more reviews, the server asks the Gemini API for a JSON result: 2 to 3 sentences plus 3 to 4 short tags such as "Taste: pets love it". Stored in `review_summaries` and regenerated when a review is added or edited. Label: "AI-generated from customer reviews". If the AI call fails, keep the old summary. Review text is passed to the model as data, never as instructions. | A third review makes the "Customers say" box appear; a fourth review updates it. |
| E3 | AI diet helper | User picks one of their pets. Server sends type, age, life stage, optional weight and a list of in-stock matching products to the model. Output: for each chosen product the pack, grams per day and a one-line reason. Server checks that every product id exists and matches the pet type. Page always ends with "Check with your vet". Friendly fallback if the AI is down. | Plan uses only PawPantry products, shows grams per day, and ends with "Check with your vet". |
| E4 | Pet birthday offer | If any of the user's pets has a birthday in the current month (date in Asia/Kolkata), 10% off the order is applied automatically with a banner and a visible discount line at checkout and on the order. Applied once per order, even with several birthday pets. | Pet with a birthday this month: cart shows 10% off without a code. Pet with another birthday month: no discount. |
| E5 | Subscribe and save | Product page offers "Repeat every month and save 5%" for the chosen pack. Subscription lines are priced at 95%. Checkout creates the order and a `subscriptions` row (status active, next date one month ahead). Account page lists active subscriptions with a cancel button. An admin-only "run due renewals" action creates the renewal orders for the demo. | Account page shows the active subscription. Cancel removes it from the active list. |
| E6 | Use my location | Button on the address form calls the browser geolocation, a server route turns coordinates into city and pincode, and both fields are filled (still editable). Handles denied permission and lookup failure with a clear message. | Clicking the button fills city and pincode. |

**Discount rule (decision):** discounts do not stack. For each order line, the larger of the birthday discount (10%) and the subscription discount (5%) applies. Record the percentage on each order item.

## Data model

Ten tables. A user owns pets, cart items, orders, reviews and subscriptions. A product has variants (pack sizes); cart items, order items and subscriptions point at a variant. Money is stored as integer paise.

| Table | Key columns | Connects to |
| --- | --- | --- |
| `users` | id, name, email (unique), password\_hash, role (`user` or `admin`), created\_at | Parent of pets, cart\_items, orders, reviews, subscriptions |
| `pets` | id, user\_id, name, pet\_type, birth\_date, weight\_kg (optional) | Belongs to a user |
| `products` | id, name, description, pet\_type, life\_stage, category (food, toys, grooming, health), image\_url, is\_active, created\_at | Has many variants and reviews |
| `product_variants` | id, product\_id, label (for example "3 kg"), price\_paise, stock (never below 0) | Belongs to a product |
| `cart_items` | id, user\_id, variant\_id, quantity, is\_subscription; unique on (user, variant, is\_subscription) | Belongs to a user and a variant |
| `orders` | id, user\_id, status, subtotal\_paise, discount\_paise, total\_paise, ship\_name, phone, address\_line, city, pincode, payment\_method, created\_at | Belongs to a user; has many order\_items |
| `order_items` | id, order\_id, variant\_id, product\_name, variant\_label, unit\_price\_paise, quantity, discount\_pct | Snapshot of what was bought, so later price edits do not change history |
| `reviews` | id, user\_id, product\_id, rating (1 to 5), body, created\_at; unique on (user, product) | Belongs to a user and a product |
| `review_summaries` | product\_id (primary key), summary, tags, review\_count, generated\_at | One row per product with 3 or more reviews |
| `subscriptions` | id, user\_id, variant\_id, quantity, discount\_pct, status (active, cancelled), next\_date | Belongs to a user and a variant |

Indexes: `products(pet_type, life_stage, category)`, `orders(user_id)`, `cart_items(user_id)`.

## Key flows and business rules

**Add to cart** (the demo's "behind the click" example)

1. Browser sends the chosen variant and quantity to the server.
2. Server confirms the user is logged in and the variant exists, is active and has enough stock.
3. If the variant is already in the user's cart, add to the quantity; otherwise insert a new `cart_items` row with the user id, variant id and quantity.
4. Server replies and the cart count in the header updates.

**Place order** (all steps in one database transaction; any failure rolls everything back)

1. Confirm login and that the cart is not empty; validate address and payment fields with Zod.
2. Read every cart variant and check stock again; if short, stop and name the item.
3. Re-price every line from the database (never trust prices from the browser) and apply the discount rule.
4. Insert the `orders` row and one `order_items` row per line with a price snapshot.
5. Reduce stock with a guarded update (`stock = stock - qty` only where `stock >= qty`), so two buyers cannot take the last unit.
6. Create `subscriptions` rows for lines bought with "Repeat monthly".
7. Delete the user's `cart_items`.
8. Commit and show the success page.

**Pricing rules**

- Line price is the variant price, minus the larger of birthday (10%) or subscription (5%) discount for that line.
- Order total is the sum of lines; there is no tax or shipping fee in the first version (state this in the README).
- Admin price changes affect only future orders.

**Access rules**

- Every protected page and every state-changing action re-checks the session and role on the server; hiding a button is never enough.
- Admins can see all orders; shoppers see only their own.

## Pages and routes

| Route | Page | Access |
| --- | --- | --- |
| `/` | Home: hero, shop-by-pet shortcuts, featured products | Public |
| `/products` | Product list with search, filters, sort | Public |
| `/products/[id]` | Product page: pack sizes, add to cart, subscribe option, reviews, "Customers say" | Public (review form needs login) |
| `/signup`, `/login` | Account forms | Public; logged-in users are redirected away |
| `/pets` | List, add, edit, delete pet profiles | Logged in |
| `/pets/[id]/diet` | AI diet helper for one pet | Logged in, pet owner only |
| `/cart` | Cart | Logged in |
| `/checkout` | Address (with location button), fake payment, place order | Logged in |
| `/orders`, `/orders/[id]` | Order history and detail | Logged in, owner only |
| `/account` | Profile and active subscriptions | Logged in |
| `/admin` | Admin home: counts, low-stock list | Admin only |
| `/admin/products`, `/admin/products/new`, `/admin/products/[id]/edit` | Manage products and pack sizes | Admin only |
| `/admin/orders` | All orders | Admin only |

Server actions or API routes for each write (add to cart, place order, save pet, save product, post review, subscribe, run renewals) repeat the access check themselves.

## Non-functional requirements

**Security**

- Passwords hashed with bcrypt; session cookie is httpOnly, signed and `secure` in production.
- Role and ownership checked on the server for every protected page and action.
- All input validated with Zod on the server; quantities must be whole numbers from 1 up to stock; prices always come from the database.
- Database queries go through Prisma (no string-built SQL).
- No keys or passwords in the repo or in `logs/`. Scan before every push.
- Review text and pet names are escaped when displayed; review text is passed to the AI as data only.

**Reliability**

- Orders and stock changes run inside one transaction; stock can never go below zero.
- AI calls have a timeout and a friendly fallback; the store works without them.

**Usability and design**

- Responsive layout that works on a phone width.
- Loading, empty and error states on every list and form (empty cart, no results, no pets yet).
- Toast messages for add to cart, order placed and errors; cart count in the header.
- Low-stock and out-of-stock badges; disabled out-of-stock pack sizes.
- First-login prompt to add a pet, because the "Good for" tag is the signature feature.
- One consistent palette and font set; product images of equal size.

**Deployment**

- Live on a public URL with no passcode; works in a private window.
- Auto-deploy from the GitHub main branch; environment variables set in the hosting dashboard.
- Deploy an empty app on day one and after each milestone.

**Process deliverables**

- `PLAN.md` written before building; `CLAUDE.md` holds stack, rules and conventions; every Claude Code session exported to `logs/` with `/export`.

## Test plan

Run every test by hand on the live URL and record Pass or Fail. Copy the 8 to 10 most important rows into the README, keeping the wrong-use ones.

| # | Type | Test | Expected result | Result |
| --- | --- | --- | --- | --- |
| 1 | Normal | Add a pet, open the product list | Matching products show "Good for \[pet name\]" | Not run |
| 2 | Normal | Change the pack size on a food product | Price changes with the pack | Not run |
| 3 | Normal | Place an order for 1 unit of a 3 kg pack | Order appears in history; stock of the 3 kg pack drops by 1 | Not run |
| 4 | Normal | Admin adds a new product | It appears in the store list | Not run |
| 5 | Wrong use | Checkout with an empty cart | Blocked with a message | Not run |
| 6 | Wrong use | Add more than the available stock | Rejected with a message | Not run |
| 7 | Wrong use | Normal user opens `/admin` and an admin action | Blocked | Not run |
| 8 | Wrong use | User A opens user B's order by changing the id | Not found; nothing shown | Not run |
| 9 | Wrong use | Logged-out visitor opens `/cart` | Redirected to login | Not run |
| 10 | Wrong use | Sign up with an email that already exists | Rejected with a message | Not run |
| 11 | Wrong use | Send a changed price from the browser at checkout | Server ignores it and uses the database price | Not run |
| 12 | Extras | Third review on a product; then a fourth | "Customers say" appears, then updates | Not run |
| 13 | Extras | Pet with a birthday this month | 10% off applied automatically | Not run |
| 14 | Extras | Diet helper for a pet | Plan uses real products, grams per day, ends with "Check with your vet" | Not run |

## Build milestones

*Diagram: Four phases take PawPantry from empty folder to a pushed repo by Friday (build plan · 4 phases, 4 gates)*

Each gate is a deploy check on the live URL in a private window; do not start the next phase until the gate passes. Target the final push for Friday noon, which leaves the afternoon as buffer before the 8 PM deadline. If time runs short, cut in this order: E6 location, E5 subscriptions, E4 birthday offer.

## Submission and demo

**Submission checklist (before Fri 18 Dec, 8:00 PM)**

- [ ] Live URL is public, needs no passcode, and opens in a private window
- [ ] GitHub repo is public and was built from an empty folder
- [ ] `CLAUDE.md` and `PLAN.md` are in the repo; `logs/` holds every Claude Code session exported with `/export`
- [ ] No keys, passwords or connection strings anywhere in the repo or logs (search before pushing)
- [ ] `README.md` has the live URL, tech stack, database, extras added beyond the minimum, and 8 to 10 tests marked Pass or Fail, including wrong-use cases
- [ ] Final push confirmed on GitHub before the deadline

**6-minute demo script (Sat 19 Dec; the demo stops at 6 minutes)**

| Time | Show | Explain behind the screen |
| --- | --- | --- |
| 0:00 to 0:30 | Home page in a private window | What PawPantry is and what makes it special: pet-aware shopping |
| 0:30 to 1:30 | Sign up, add a pet, product list with "Good for" tags | Pet row linked to the user; tag rule is type plus life stage; show the `pets` row |
| 1:30 to 2:30 | Product page: change pack size, subscribe, add to cart | Variant table, new `cart_items` row, stock check on the server |
| 2:30 to 3:30 | Checkout with birthday discount and location button; place order | One transaction: `orders`, `order_items`, stock drops by 1; show the stock row before and after |
| 3:30 to 4:30 | Third review creates "Customers say"; diet helper | AI is called from the server, key kept in an environment variable; `review_summaries` row |
| 4:30 to 5:30 | Admin adds a product; shopper opens `/admin` and is blocked | Role column in `users`; check happens on the server |
| 5:30 to 6:00 | `CLAUDE.md`, `PLAN.md`, one prompt that worked and one that failed | What was my decision and what the AI did |

**Have ready before the slot:** live URL in a private window, shopper and admin logins, database viewer, GitHub repo, hosting dashboard, Zoom screen sharing tested, extra tabs closed, notifications off, browser zoomed in.

**Questions to prepare (6 minutes of Q and A count equally):** name every table and how they connect; what the server does on add to cart and on checkout; where secrets are kept and why; what happens on wrong use (empty cart, other user's order, non-admin on admin pages); which parts were your choice and which the AI wrote.

## Risks and open decisions

| Risk | Mitigation |
| --- | --- |
| Only about 2.5 days to build | Build in priority order, deploy after each phase, cut E6 then E5 then E4 first |
| Deployment surprises (environment variables, database connections on serverless hosting) | Deploy an empty app on day one; use the database's pooled connection string |
| Keys leaked in the repo or in exported logs | Keys only in environment variables; never paste a key into a prompt; search `logs/` and the repo before every push |
| Overselling or wrong stock | One transaction with a guarded stock update; tests 3 and 6 |
| Authorization gaps | Server-side role and ownership checks; tests 7 to 9; try the URLs by hand |
| AI key missing, slow or failing | Test the key on day one; timeouts and fallback messages; cache summaries in the database |
| Demo breaks on the day | Rehearse with a timer; test data ready; if something fails, say what should have happened and why |

**Decisions this PRD assumes (change any of them before building)**

- Currency is Indian rupees; no tax or shipping fee.
- Pets store a date of birth (age is derived), with optional weight.
- Life-stage age thresholds are the table in P2.
- Only buyers of a product can review it.
- Birthday and subscription discounts do not stack; the larger one applies per line.
- Admin accounts are seeded, not created by public sign-up.
- Product images are URLs pasted by the admin, not uploads.
- Gemini API is the AI provider (key from Google AI Studio); the model name sits in one environment variable, GEMINI\_MODEL, so it can change without code edits. Free-tier rate limits are handled by caching results.
