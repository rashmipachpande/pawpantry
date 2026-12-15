# PLAN.md: PawPantry build plan

Written before building. Follow the phases in order and deploy after each one.
Deadline: Fri 18 Dec 2026, 8:00 PM (target final push: Fri noon). Demo: Sat 19 Dec 2026, 2:00 to 4:00 PM.

## 1. What we are building

PawPantry is an online store for dog, cat, bird and fish owners. A shopper adds pet profiles and sees a "Good for [pet name]" tag on products that suit each pet. Food comes in 1 kg, 3 kg and 10 kg packs, each with its own price and stock. An admin manages products and sees orders. Payment is fake.

Product requirements live in the PRD (PawPantry PRD doc). This file is the order of work.

## 2. Tech stack (decided)

| Layer | Choice |
| --- | --- |
| Framework | Next.js (App Router) + TypeScript |
| Styling | Tailwind CSS (shadcn/ui optional) |
| Database | PostgreSQL on Supabase (used only as a database) |
| Data access | Prisma |
| Auth | Own email + password: bcrypt hash, signed httpOnly session cookie, `role` column |
| Validation | Zod (every server action and API route) |
| AI | Google Gemini API via the `@google/genai` SDK, server-side only |
| Hosting | Vercel (app) + Supabase (database) |

Environment variables (never committed): `DATABASE_URL`, `SESSION_SECRET`, `GEMINI_API_KEY`, `GEMINI_MODEL`.
Commit `.env.example` with fake values. `.env` is in `.gitignore`.

Gemini notes:
- Keep the model name in `GEMINI_MODEL` (a current Flash model; check ai.google.dev for the latest name and the exact JSON-output syntax before coding).
- Ask for JSON output, then validate it with Zod before using it.
- Set a timeout, catch errors, show a friendly fallback, and cache results in the database. Free-tier rate limits are real.
- Treat review text as data inside the prompt, never as instructions.

## 3. Ground rules for every Claude Code session

- One feature per prompt, with the acceptance criteria written in the prompt.
- Server checks everything: login, role, ownership, stock, price. Never trust the browser.
- Prices always come from the database. Money is stored as integer paise.
- Order placement is one database transaction.
- No secrets in code, prompts, logs or README.
- After each feature: run it, try one wrong-use case, commit with a clear message.
- After each session: run `/export` into `logs/`, then check the file for keys before committing.
- Keep a short notes file of decisions (mine vs the AI's) for the demo.

## 4. Phases

### Phase 0: Setup (Tue night)
- [ ] Create empty folder, `git init`, public GitHub repo
- [ ] Add `PLAN.md` and `CLAUDE.md` (stack, rules above, folder layout)
- [ ] `.gitignore`, `.env.example`
- [ ] Create Supabase project, copy the pooled connection string to `.env` and to Vercel
- [ ] Get a Gemini API key from Google AI Studio and test one call from a throwaway script
- [ ] Scaffold Next.js + TypeScript + Tailwind + Prisma
- [ ] Deploy the empty app to Vercel; set environment variables there

### Phase 1: Foundation (Tue night to Wed morning)
- [ ] Prisma schema: users, pets, products, product_variants, cart_items, orders, order_items, reviews, review_summaries, subscriptions
- [ ] Migrate the database
- [ ] Seed script (safe to re-run): 30+ products (12 food, 8 toys, 5 grooming, 5 health), variants (food: 1, 3, 10 kg), 1 admin, 1 shopper with 2 pets (one birthday this month), a few reviews
- [ ] Sign up, log in, log out (hash, cookie, validation, duplicate email)
- [ ] Route guards: logged-in pages and admin pages
- Gate 1: sign up and log in work on the live URL

### Phase 2: Store core (Wed)
- [ ] Product list from the database (image, name, "from price", stock)
- [ ] Search, filters (pet type, life stage, category), price sort, URL query
- [ ] Product page with pack-size selector (price and stock change)
- [ ] Pet profiles: add, edit, delete; life stage derived from type and age (config file)
- [ ] "Good for [pet name]" tags on cards and product page; "Good for my pets" filter
- [ ] Cart in `cart_items`: add, update, remove, stock checks, server totals
- [ ] Checkout: address form, fake payment screen, transaction (order, order_items, stock down, clear cart)
- [ ] Order history and order detail (owner only)
- Gate 2: all four "Done when" checks pass on the live URL, except the admin one

### Phase 3: Admin and extras (Thu)
- [ ] Admin: product list, add and edit product with variants, deactivate, all orders
- [ ] E1 Roles and private pages: server checks everywhere, order ownership by id + user id
- [ ] E2 Reviews and ratings (buyers only), average and count
- [ ] E2 "Customers say" AI summary at 3+ reviews, regenerated on new review, labelled "AI-generated from customer reviews"
- [ ] E3 AI diet helper: grams per day from real products, ends with "Check with your vet"
- [ ] E4 Birthday offer: 10% off in the birthday month, shown clearly
- [ ] E5 Subscribe and save: 5% off, account page lists active subscriptions, cancel, admin "run renewals"
- [ ] E6 Use my location (only if time remains)
- Gate 3: admin and E1 to E3 work on the live URL

### Phase 4: Ship (Fri)
- [ ] Polish: empty, loading and error states, toasts, badges, mobile width
- [ ] Run the full test list on the live URL in a private window; record Pass or Fail
- [ ] Search repo and `logs/` for keys and connection strings; remove any
- [ ] Write README (live URL, stack, database, extras, 8 to 10 tests with Pass or Fail, including wrong use)
- [ ] Push; confirm on GitHub; recheck live URL
- Gate 4: everything pushed before 8:00 PM (target noon)

### Phase 5: Demo prep (Fri night)
- [ ] Write the 6-minute script (see PRD)
- [ ] Rehearse once with a timer
- [ ] Keep open: live URL (private window), shopper and admin logins, database viewer, GitHub repo, hosting dashboard
- [ ] Test Zoom screen sharing; close extra tabs; zoom the browser in

## 5. If time runs short, cut in this order
1. E6 Use my location
2. E5 Subscribe and save
3. E4 Birthday offer
4. Polish items (similar products, admin dashboard cards)

Never cut: the 8 core features, the PawPantry rules, E1 Roles and private pages, deployment, README tests.

## 6. Test list (copy the best 8 to 10 into the README)

| # | Test | Expected |
| --- | --- | --- |
| 1 | Add a pet, open product list | Matching products show "Good for [pet name]" |
| 2 | Change pack size on a food product | Price changes |
| 3 | Order 1 unit of the 3 kg pack | Order in history; that pack's stock drops by 1 |
| 4 | Admin adds a product | It appears in the store |
| 5 | Checkout with an empty cart | Blocked |
| 6 | Add more than the stock | Rejected |
| 7 | Normal user opens `/admin` | Blocked |
| 8 | User A opens user B's order id | Not found |
| 9 | Logged-out visitor opens `/cart` | Redirected to login |
| 10 | Sign up with an existing email | Rejected |
| 11 | Changed price sent from the browser | Ignored; database price used |
| 12 | Third review, then a fourth | "Customers say" appears, then updates |
| 13 | Pet with birthday this month | 10% off applied automatically |
| 14 | Diet helper | Real products, grams per day, ends with "Check with your vet" |

## 7. Submission checklist

- [ ] Live URL public, no passcode, works in a private window
- [ ] Public GitHub repo built from an empty folder
- [ ] `CLAUDE.md`, `PLAN.md`, `logs/`, `README.md` in the repo
- [ ] No keys or passwords in repo or logs
- [ ] Final push before Fri 18 Dec, 8:00 PM
