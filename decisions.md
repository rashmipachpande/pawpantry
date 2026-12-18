# decisions.md

Decision log for PawPantry: what was decided, by whom, and why. Used for the demo question "which parts were your choice and which did the AI write?". New decisions go at the bottom. `AUDIT_LOG.md` records file changes; this file records choices. No secrets here.

"Who": **User** = decided by the builder; **PRD** = fixed by the PRD the builder wrote; **Claude** = proposed by Claude and accepted when the builder approved the draft.

| # | Date | Decision | Alternatives | Who | Why | Where |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 2026-12-15 | Stack: Next.js + TypeScript, Tailwind, PostgreSQL on Supabase, Prisma, Zod, own auth, Gemini, Vercel | Neon for the database | PRD | One project, one URL, real transactions for stock | `architecture.md` |
| 2 | 2026-12-15 | Money in INR as integer paise; no tax or shipping | Decimal rupees | PRD | Avoids rounding errors; keeps v1 simple | `data_model.md`, `09-place-order.md` |
| 3 | 2026-12-15 | Pets store date of birth; life stage is derived, not stored | Store life stage on the pet | PRD, Claude (not stored) | Age also powers the birthday offer; life stage stays correct as the pet ages | `data_model.md`, `11-overview.md` |
| 4 | 2026-12-15 | Senior starts at whole-year age 8 for dogs (7 for "over 7"), likewise for other pets | Treat 7.0 years as senior | Claude, approved by user | Matches the PRD wording "over 7 years" | `11-overview.md` |
| 5 | 2026-12-15 | Discounts do not stack; larger of birthday 10% or subscription 5% per line | Stack both | PRD | Simple to explain and test | `09-place-order.md` |
| 6 | 2026-12-15 | Admins are seeded, never created through sign-up | Admin invite flow | PRD | Smaller attack surface | `08-security-policies.md` |
| 7 | 2026-12-15 | Product images are pasted URLs; no upload or storage service (so no image-storage design file) | Supabase Storage uploads | PRD, user | No storage setup in 2.5 days | `architecture.md` |
| 8 | 2026-12-15 | Only buyers of a product can review it | Any logged-in user | PRD | Honest reviews | `08-security-policies.md` |
| 9 | 2026-12-15 | Order status has one value, `placed`, in v1 | Add shipped and delivered | Claude, approved by user | No delivery tracking in scope | `data_model.md` |
| 10 | 2026-12-15 | Payment methods: card, UPI, cash on delivery (all fake) | Card only | Claude, approved by user | Realistic choice screen; no payment data stored | `09-place-order.md` |
| 11 | 2026-12-15 | Phone is 10 digits; pincode is 6 digits | Free-text phone | Claude, approved by user | Simple Indian format validation | `09-place-order.md` |
| 12 | 2026-12-15 | Products are deactivated, never deleted | Hard delete | Claude, approved by user | Keeps order history intact | `data_model.md` |
| 13 | 2026-12-15 | Renewal orders reuse the subscriber's latest order address | Saved addresses | Claude, approved by user | Multiple saved addresses are out of scope | `11-overview.md` |
| 14 | 2026-12-15 | Role is read from the database on every request, not stored in the cookie | Role in signed cookie | Claude, approved by user | A role change takes effect at once | `08-security-policies.md` |
| 15 | 2026-12-15 | Added optional `DIRECT_URL` env var for Prisma migrations | Run migrations on the pooled URL | Claude, approved by user | Pooled connections may not run migrations | `architecture.md` |
| 16 | 2026-12-15 | Diet helper: server filters candidate products, then re-checks the model's answer against them | Trust the model output | Claude, approved by user | Plan can only contain real, in-stock, matching products | `api_spec.md` |
| 17 | 2026-12-15 | Reverse-geocoding provider chosen later, in Phase 3 | Choose now | Claude, approved by user | E6 is the first feature to be cut | `api_spec.md` |
| 18 | 2026-12-15 | Warm orange palette, Inter font | Other palettes | Claude, approved by user | Friendly pet-store feel; high contrast | `design_tokens.md` |
| 19 | 2026-12-15 | First-login prompt is a dismissible banner; signup redirects to `/pets` with the form open | Modal | Claude, approved by user | The "Good for" tag is the signature feature | `components.md` |
| 20 | 2026-12-15 | Added `/checkout/success` route; low-stock badge at 5 or fewer; "Good for" tag truncates after 2 names | n/a | Claude, approved by user | PRD names a success page but no route | `sitemap_urls.md`, `components.md` |
| 21 | 2026-12-15 | Design files live in `docs/design/`, named after the user's screenshot, numbered 01 to 11 without gaps | Keep the screenshot's gaps | User | One home for design; clean numbering | `docs/design/` |
| 22 | 2026-12-15 | Skipped 13-slot-rules, 15-image-storage and 16-recipe-to-cart from the screenshot | Adapt them | User | They do not match PawPantry | `docs/design/` |
| 23 | 2026-12-15 | `decisions.md` is in the project root | Inside `docs/` | User | Easy to find; stays outside the design folder | `decisions.md` |
| 24 | 2026-12-15 | Claude keeps an audit log of every change in `AUDIT_LOG.md` | None | User | Traceability for the demo | `AUDIT_LOG.md`, `CLAUDE.md` |
| 25 | 2026-12-18 | `GEMINI_MODEL` is `gemini-3.1-flash-lite` | `gemini-flash-latest` (31.8 s), 2.5 models (unavailable to new users) | Claude, from measured latency | Page actions need a 1-2 s answer; the name is still one env var | `.env.example`, `api_spec.md` |
| 26 | 2026-12-18 | Admin renewals form has a "treat all active subscriptions as due" checkbox | Only real due dates | Claude | Subscriptions are due a month out, so the demo would otherwise create nothing | `src/actions/admin.ts` |
| 27 | 2026-12-18 | Existing pack sizes cannot be removed in the product form (new rows can) | Delete variants | Claude | Order items and carts point at variants; deactivate the product instead | `src/components/product-form.tsx` |
| 28 | 2026-12-18 | Reverse geocoding uses OpenStreetMap Nominatim, server-side, with a generic User-Agent | Paid geocoder | Claude | Free, no key; low demo volume; coordinates not stored | `src/app/api/geocode/route.ts` |
| 29 | 2026-12-18 | Birthday discount and subscription rows were built in Phase 2 with checkout | Wait for Phase 3 | Claude | Same pricing and transaction code | `src/actions/orders.ts` |
| 30 | 2026-12-18 | Row-level security on all tables with no policies | Leave Supabase API open | Claude, after user shared the publishable key | The key could otherwise read `users` including password hashes | `prisma/migrations/*_init/migration.sql` |
| 31 | 2026-12-18 | No global `loading.tsx` skeleton; loading feedback is on buttons and the AI helper | Root skeleton page | Claude, after a failed live test | A root loading boundary made redirects and not-found return HTTP 200; correct status codes matter for the access tests | `docs/design/06-ui-states.md` (skeleton rows are not built) |
| 32 | 2026-12-18 | Keep typed form values after a failed submit (server returns them, never passwords) | Client-side controlled inputs | Claude, after the Playwright test found fields being wiped | Works without extra client JS and keeps server-side validation as the single source | `src/lib/form-values.ts` |
| 33 | 2026-12-18 | Use real openly licensed photos for product images, with credits in `docs/image-credits.md` | Generated tiles; random picsum photos; paid stock key | User (rejected generated images, asked for real ones); Claude chose the sources | No API key available; Commons and Openverse need none. Photos are topic-matched, not the exact pack | `public/products/`, `docs/image-credits.md` |
| 34 | 2026-12-18 | Catalogue grows from 30 to 34 products | Keep 30 | Claude, user agreed ("do it") | "30+" can be read as more than 30; 4 more removes the doubt at little cost | `prisma/seed.ts` |
| 35 | 2026-12-18 | Redesign is look and layout only; brief features and ideas must not change; the 10 extras are additive; work happens on `main` with tests before each push | Branch + preview; redesign after 8 PM | User | The user wants the brief kept intact and chose `main` with testing over a branch | `docs/design/mockups/`, plan file |
| 36 | 2026-12-18 | Favourites / Saved items are added, as an exception to rule 11 (no wishlists) | Skip it | User (asked in chat) | The user explicitly asked for it after the brief features were done; it is small and does not touch orders or prices | `CLAUDE.md`, `src/actions/favorites.ts` |
| 37 | 2026-12-18 | Animated pet character is hand-drawn SVG with CSS, not Lottie | Lottie files | Claude, user approved the plan | No licensed Lottie file with smile and twirl for all four animals could be downloaded; SVG is tiny, works for every pet type and costs nothing on phones. Lottie can replace it later if the user supplies files | `src/components/pet-mascot.tsx` |
| 38 | 2026-12-18 | Selected pet is a cookie (`pp_pet`) checked against the user's own pets; it changes emphasis only | Store on the user row | User chose "switcher in the header, remembered" | Matching, prices and discounts must stay exactly as in the brief | `src/lib/selected-pet.ts` |
