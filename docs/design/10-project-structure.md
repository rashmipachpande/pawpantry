# 10. Project structure

## Folder layout

```
PetPaw/
  CLAUDE.md  PLAN.md  TODO.md  AUDIT_LOG.md  README.md
  .env.example  .gitignore
  docs/                      design docs (this folder)
  logs/                      exported Claude Code sessions (no secrets)
  prisma/
    schema.prisma            the 10 tables
    seed.ts                  safe to run twice (upserts by natural key)
  src/
    app/
      (store)/               public pages: /, /products, /products/[id]
      (auth)/                /login, /signup
      (account)/             /pets, /pets/[id]/diet, /cart, /checkout, /orders, /account
      admin/                 /admin, /admin/products..., /admin/orders
      api/geocode/route.ts   E6 coordinates to city and pincode
      layout.tsx  globals.css
    actions/                 server actions, one file per area (auth, cart, orders, pets, products, reviews, subscriptions, ai)
    components/              ui/ (button, input, toast...), product-card, pack-selector, header...
    lib/
      db.ts                  Prisma client singleton
      session.ts             sign, verify, read, set, clear cookie
      guards.ts              requireUser, requireAdmin, getCurrentUser
      pricing.ts             pure pricing and discount functions
      life-stage.ts          pet life stage + the config table
      good-for.ts            product and pet match
      money.ts               paise to rupee formatting
      dates.ts               Asia/Kolkata helpers (current month, add one month)
      ai/gemini.ts           one wrapper: timeout, JSON, Zod validation
      ai/review-summary.ts   E2 prompt and parser
      ai/diet-plan.ts        E3 prompt and parser
      validation/            Zod schemas per area
    middleware.ts            cheap redirect for logged-out users on private paths
```

Rules: pure logic (`pricing`, `life-stage`, `good-for`, `money`, `dates`) has no database or framework imports so it is easy to test and explain. Pages read data through Prisma in server components; every write goes through a server action in `src/actions/`.

## Seed script (P5)
- Upsert products by unique name and variants by `(product_id, label)`, so a second run changes nothing.
- 30+ products: 12 food (3+ per pet type, several life stages, each with 1, 3, 10 kg), 8 toys (2+ per pet type), 5 grooming (dog, cat, bird), 5 health (supplements, flea and tick, fish water conditioner); image URLs from a stable public source.
- Users: one admin, one shopper with two pets (one with a birthday in the current month, computed from today's date at seed time), and a few reviews. Seed passwords come from the seed script only, never reused elsewhere, and are written in the README for the demo only if they are throwaway demo credentials.

## Deployment
- GitHub `main` auto-deploys to Vercel; env vars set in the dashboard.
- Prisma: `prisma generate` in the build step; migrations applied with `prisma migrate deploy` against Supabase.
- Deploy an empty app on day one and after each gate.
