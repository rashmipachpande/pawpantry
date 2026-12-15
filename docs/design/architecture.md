# Architecture

Source: PRD "Tech stack". One Next.js project holds pages and server code, with PostgreSQL as the database, so there is one URL to deploy and one place to explain.

## Stack

| Layer | Choice | Why |
| --- | --- | --- |
| App framework | Next.js (App Router) with TypeScript | Pages and server code in one project |
| Styling | Tailwind CSS (shadcn/ui optional) | Fast, consistent design; tokens in design-tokens.css |
| Database | PostgreSQL on Supabase, used only as a database | Real transactions for stock, foreign keys |
| Data access | Prisma | Schema file documents every table |
| Auth | Own email and password: bcrypt plus signed httpOnly cookie | Few moving parts |
| Validation | Zod | One place to reject bad input on the server |
| AI | Google Gemini via `@google/genai`, server only | Diet helper and review summary |
| Images | Image URLs stored in `products.image_url` | No storage setup; admin pastes a URL |
| Hosting | Vercel (app) and Supabase (database) | Auto-deploy from GitHub |

## Layers and request flow

```
Browser
  |  page request or form submit (server action)
  v
Next.js server
  1. guards.ts   -> read cookie, load user, check role (requireUser / requireAdmin)
  2. validation  -> Zod parses the input
  3. actions/    -> business logic (pure helpers in lib/: pricing, life-stage, good-for)
  4. Prisma      -> PostgreSQL (transaction for orders)
  5. lib/ai      -> Gemini (only for reviews summary and diet plan), validated output
  |
  v
Result { ok, data | error } -> page re-renders, toast shows
```

Rules:
- Pages read through Prisma in server components; every write is a server action that repeats the access check.
- Pure logic has no database or framework imports, so it is easy to test and explain.
- Nothing secret is sent to the browser.

Related files: 08-security-policies.md (auth and guards), 09-place-order.md (transaction), api_spec.md (actions and AI), 10-project-structure.md (folders, seed, deploy), data_model.md (tables).

## Environment variables

| Name | Purpose | Where set |
| --- | --- | --- |
| `DATABASE_URL` | Supabase pooled connection string | `.env` locally, Vercel dashboard |
| `DIRECT_URL` | Direct connection used only for Prisma migrations (if the pooled URL cannot migrate) | `.env` locally |
| `SESSION_SECRET` | Signs the session cookie (32+ random characters) | `.env`, Vercel |
| `GEMINI_API_KEY` | AI features | `.env`, Vercel |
| `GEMINI_MODEL` | Model name, changeable without code edits | `.env`, Vercel |

`.env.example` lists names with fake values; `.env` is in `.gitignore`. Nothing is exposed to the browser (no `NEXT_PUBLIC_` secrets).
