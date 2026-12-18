# TODO.md: PawPantry task list

Derived from `PawPantry PRD.md`, ordered to match `PLAN.md`. Tick items as they are done.
Deadline: Fri 18 Dec 2026, 8:00 PM (target push: noon). Demo: Sat 19 Dec 2026.
Rule: do not start a phase until the previous gate passes on the live URL (private window).

## Phase D: Design (do first)

### D1. Product and data design
- [x] Confirm the PRD "Decisions this PRD assumes" (INR, DOB-based age, life-stage table, buyers-only reviews, non-stacking discounts, seeded admin, image URLs, Gemini) → `docs/design/11-overview.md` (awaiting your review)
- [x] Draw the ER diagram for the 10 tables (users, pets, products, product_variants, cart_items, orders, order_items, reviews, review_summaries, subscriptions) with keys, unique constraints and indexes → `docs/design/data_model.md`
- [x] Define enums: role, pet_type, life_stage, category, order status, subscription status → `docs/design/data_model.md`
- [x] Write the life-stage config (type x age thresholds) as one file spec → `docs/design/11-overview.md`
- [x] Write the pricing function spec: line price = variant price minus max(birthday 10%, subscription 5%); money in integer paise → `docs/design/09-place-order.md`
- [x] Write the place-order transaction as numbered steps (validate, re-check stock, re-price, insert order and items, guarded stock update, subscriptions, clear cart) → `docs/design/09-place-order.md`

### D2. UX and visual design
- [x] Sitemap and route map with access level per route (public / logged in / owner only / admin) → `docs/design/sitemap_urls.md`
- [x] Low-fidelity wireframes: Home, Product list (filters + search + sort), Product page (pack selector, subscribe, reviews, "Customers say"), Cart, Checkout, Orders list and detail, Pets, Diet helper, Account, Admin pages → `docs/design/02-wireframes-store.md` to `05-wireframes-admin.md`
- [x] Pick palette, font set and spacing scale; define Tailwind theme tokens → `docs/design/design_tokens.md`, `design-tokens.css`
- [x] Design core components: product card (equal-size image, "from price", stock badge, "Good for" tag), pack-size selector, toast, empty / loading / error states, header with cart count → `docs/design/components.md`, `06-ui-states.md`
- [x] Mobile-width layouts for list, product, cart and checkout → `docs/design/02-wireframes-store.md`, `07-accessibility.md`
- [x] Decide first-login prompt to add a pet → `docs/design/components.md`

### D3. Technical design
- [x] Folder layout (app routes, `lib/` for auth, pricing, life-stage, AI; `prisma/`; `logs/`) → `docs/design/10-project-structure.md`
- [x] Auth design: bcrypt, signed httpOnly cookie, session helper, `requireUser` / `requireAdmin` guards → `docs/design/08-security-policies.md`
- [x] Server action / API route list for every write, each with its Zod schema and access check → `docs/design/api_spec.md`
- [x] AI design: prompts, JSON schemas, Zod validation, timeout, fallback, caching in `review_summaries`; review text passed as data only → `docs/design/api_spec.md`
- [x] Env vars: `DATABASE_URL`, `SESSION_SECRET`, `GEMINI_API_KEY`, `GEMINI_MODEL` (plus `DIRECT_URL` for migrations) → `docs/design/architecture.md`
- [x] Write `CLAUDE.md` (stack, ground rules, conventions, folder layout) → `CLAUDE.md`

**Gate D:** ER diagram, wireframes, theme and route/action list reviewed and agreed.

## Phase 0: Setup
- [x] Empty folder, `git init`, public GitHub repo → https://github.com/rashmipachpande/pawpantry
- [x] Commit `PLAN.md`, `CLAUDE.md`, `TODO.md`, `.gitignore`, `.env.example` (fake values)
- [x] Create Supabase project; pooled (6543) and session-pooler (5432) strings in `.env` and Vercel production; connection tested
- [x] Get Gemini key (Google AI Studio); tested model listing and one JSON-mode call from a throwaway script; model later changed to `gemini-3.1-flash-lite` (the first choice took 32 s per call)
- [x] Scaffold Next.js 16 + TypeScript + Tailwind 4 + Prisma 7 (+ Zod, bcryptjs, jose, `@google/genai`, tsx); production build passes
- [x] Deploy the empty app to Vercel (GitHub connected, auto-deploys from `main`) → https://pawpantry-phi.vercel.app (public, HTTP 200); production env vars GEMINI_API_KEY, GEMINI_MODEL, SESSION_SECRET set. DATABASE_URL and DIRECT_URL added too

## Phase 1: Foundation
- [x] Prisma schema from the D1 ER diagram; migrate (`prisma/schema.prisma`, migration `init` applied; adds order_no, CHECK constraints, RLS on all tables)
- [x] Seed script, safe to run twice: 34 products (14 food, 9 toys, 5 grooming, 6 health), 62 variants (food 1/3/10 kg), admin, shopper with 2 pets (Bruno has a birthday this month), 2 reviews on "Adult Dog Chicken & Rice" (`npm run seed`)
- [x] F1 Sign up / log in / log out: Zod validation, min 8 chars, bcrypt, duplicate email rejected, one generic wrong-password error, role `user` forced (tested by hand against the production build)
- [x] Session helper and route guards (`src/lib/session.ts`, `src/lib/guards.ts`): `requireUserPage`, `requireAdminPage`
- [x] Base layout: header with cart count, toast provider, theme tokens applied
- [x] Pure logic written and checked with 11 assertions: life stage, Good-for match, pricing (`src/lib/*.ts`)

**Gate 1: PASSED** on https://pawpantry-phi.vercel.app (login ok, wrong password and unknown email give the same generic error).

Demo logins (throwaway, seeded): admin `admin@pawpantry.test`, shopper `asha@pawpantry.test`.

## Phase 2: Store core
- [x] F2 Product list from the database (image, name, "from price", stock badges) → `/products`
- [x] F3 Search by name; filters (pet type, life stage, category); price sort; all in URL query; friendly empty result (no pagination: 34 products fit one page)
- [x] F4 Product page with pack-size selector (price and stock change; out-of-stock packs disabled), quantity stepper, subscribe checkbox
- [x] P2 Pet profiles: add, edit, delete (owner only); age from DOB; optional weight; life stage from `src/lib/life-stage.ts`
- [x] P3 "Good for [pet name]" tags on cards and product page; "Good for my pets" filter
- [x] F5 Cart in `cart_items`: merge same variant, change quantity, remove, stock checks, server-side totals, per-user isolation
- [x] F6 Checkout: address form, payment choice with demo-payment note, empty cart blocked; place-order transaction (order, items, guarded stock update, subscriptions, clear cart); success page with order number
- [x] F7 Order history and order detail, fetched by order id + user id
- [x] E4 Birthday 10% (done early, inside pricing and checkout) and the subscription row creation for E5 at checkout
- [x] Home page: hero, shop by pet, featured products, add-a-pet banner

Checked by script against a local production build: logged-out redirects, empty cart blocked, quantity above stock rejected, bad pincode rejected, browser-sent prices ignored, order placed with DB price and 10% birthday discount, stock 25 to 24, cart cleared, another user gets 404 for the order and success page.

**Gate 2: PASSED** on the live URL (tags, pack sizes, add to cart, checkout, order in history, stock drops).

## Phase 3: Admin and extras
- [x] F8 Admin (`/admin`, `/admin/products`, new/edit with pack sizes, activate/deactivate, `/admin/orders`); a new product appears in the store at once
- [x] E1 Server-side role and ownership checks: admin layout (non-admin gets 404, logged-out goes to login), `adminOrNull()` inside every admin action, pets/cart/subscriptions/orders matched by id AND user id
- [x] E2 Reviews: buyers only, 1-5 stars, one per user per product, editable; average and count on the product page
- [x] E2 "Customers say" AI summary at 3+ reviews, regenerated on add/edit, labelled "AI-generated from customer reviews", old summary kept on failure
- [x] E3 AI diet helper `/pets/[id]/diet`: only in-stock matching food, server re-validates every product and pack, grams per day, always ends with "Check with your vet", friendly fallback
- [x] E4 Birthday offer: 10% off in the birthday month (Asia/Kolkata), banner in cart, discount line in cart, checkout and order
- [x] E5 Subscribe and save: 5% off, account page lists active subscriptions with cancel, admin "run due renewals" (with a demo checkbox to treat all as due)
- [x] E6 Use my location: `/api/geocode` (OpenStreetMap Nominatim) fills city and pincode, editable; permission denied and lookup failure messages. Browser permission flow itself must be tried by hand on the live site
- [x] Discount percentage recorded on each order item; larger discount wins per line

Checked by scripts against a local production build: logged-out and shopper blocked from all admin pages; shopper replaying `saveProduct` and `runDueRenewals` blocked; invalid image URL rejected; admin product appears in `/products`; 3rd review creates the summary in 2.1 s; prompt injection in a review ignored; bad key keeps the old summary; diet plan only contains real in-stock matching packs; renewal creates an order with the right discount and stock drop; cancel works.

**Gate 3: PASSED** on the live URL (admin, reviews + AI summary, diet helper, birthday offer all verified there).

## Phase 4: Ship
- [x] Polish: error state with Retry, friendly not-found page, button loading states, toasts, low-stock and out-of-stock badges, empty states, security headers. Not built: skeleton loading page (it broke redirect and 404 status codes; see decisions.md #31). Mobile width: layouts use responsive Tailwind classes but have NOT been checked by eye on a phone
- [x] Run the full test list on the live URL: all 14 PRD tests passed (25 checks, `scripts/live-test.cjs`); results are in the README
- [x] Session log in `logs/claude-code-session-2026-12-15-to-18.md`: built from the saved transcript (Claude cannot run `/export` itself), reasoning omitted, tool output truncated, secrets redacted and scanned. The session continues after the export, so run `/export` yourself at the very end for the official file, scan it, then add it to `logs/`
- [x] Search repo, git history and working tree for keys and connection strings: none found. **Before pushing `logs/`, scan again: this chat contains a pasted Gemini key and database password**
- [x] Write `README.md`: live URL, stack, database, extras, tests with Pass/Fail, out-of-scope list, no tax/shipping note
- [x] Push; confirmed deploy live and tests rerun on the live URL
- [ ] Final check in a real private window by the user (location button, phone width)

**Gate 4:** everything except `logs/` is pushed; target was noon Fri 18 Dec.

## Phase 5: Demo prep
- [x] Write the 6-minute script, question list and logins → `docs/demo-script.md`
- [ ] Fill in "one prompt that worked, one that failed" in your own words
- [ ] Rehearse once with a timer
- [ ] Ready: live URL (private window), shopper and admin logins, Supabase table editor, GitHub repo, Vercel dashboard
- [ ] Test Zoom screen sharing; close extra tabs; zoom the browser in

## Cut order if time runs short
1. E6 location  2. E5 subscriptions  3. E4 birthday offer  4. Polish items

Never cut: F1 to F8, P1 to P5, E1, deployment, README tests.

## Submission checklist
- [x] Live URL public, no passcode, works in a private window
- [x] Public GitHub repo built from an empty folder
- [x] `CLAUDE.md`, `PLAN.md`, `logs/`, `README.md` in repo
- [x] No keys, passwords or connection strings in repo or logs
- [ ] Final push confirmed before Fri 18 Dec, 8:00 PM


## Phase R: Pet-First redesign, 10 extras and Favourites (18 Dec 2026)
- [x] Migration: favorites table, order status packed/shipped (additive, applied)
- [x] Green tokens, header with pet switcher, dark mode, selected pet cookie
- [x] Animated pet character (SVG; smile and twirl on hover or tap)
- [x] Favourites / Saved items
- [x] X1 zoom and You may also like, X2 why this fits, X3 cart hint, X4 stock labels
- [x] X5 dark mode, X6 admin stats, X8 pet-aware home
- [x] X7 AI ask box, X9 order again, X10 order timeline and admin status steps
- [x] Pet-First page layouts for checkout, pets, diet, account, login and signup (look only)
- [ ] Final full test run on live and push before 8:00 PM
