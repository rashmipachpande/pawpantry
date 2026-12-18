# 08. Security policies

Source: PRD "Non-functional requirements", E1, F1. Tests 7 to 11 in the PRD check these rules.

## Authentication and sessions (F1, E1)

| Item | Design |
| --- | --- |
| Password | bcrypt hash (cost 10 or more); plain password never logged or stored |
| Session cookie | `pp_session`, value = signed token of `{ userId, issuedAt }` using `SESSION_SECRET` (HMAC SHA-256; `jose` or Node `crypto`); `httpOnly`, `sameSite=lax`, `secure` in production, 7-day expiry, path `/` |
| Role | Not in the cookie. Each request loads the user row (id, role) from the database, so a role change takes effect at once |
| Login errors | One generic message for unknown email and wrong password |
| Logout | Server action clears the cookie |
| Signup | Zod validates; lower-case the email; duplicate email rejected (unique index is the final guard); role forced to `user` |
| CSRF | Server actions plus `sameSite=lax`; no state change on GET |

Guards (`lib/guards.ts`):
- `getCurrentUser()` returns the user or null.
- `requireUser()` returns the user or redirects to `/login?next=...` (pages) or returns an error result (actions).
- `requireAdmin()` calls `requireUser()` then rejects unless `role === 'admin'`.

`middleware.ts` only does an early redirect for `/cart`, `/checkout`, `/orders`, `/pets`, `/account` when no session cookie exists. It is a convenience: the real check is repeated in each page and action.

## Access rules (E1)

| Rule | Detail |
| --- | --- |
| Logged-out visitor | Can browse; `/cart`, `/checkout`, `/orders`, `/pets`, `/account` redirect to `/login` |
| Shopper | Own data only; `/admin` blocked |
| Admin | `/admin/*` and admin actions; sees all orders |
| Orders | Always queried by order id and user id together; non-owner gets "not found" (admins use the admin order view) |
| Every write | Re-checks session and role itself; hiding a button is never enough |

## Security checklist (maps to PRD tests 7 to 11)
- Role and ownership re-checked in every page and action.
- Zod on all input; quantities whole numbers; prices only from the database.
- Prisma only, no string-built SQL.
- React escapes review text, pet names and addresses; no `dangerouslySetInnerHTML`.
- Security headers via `next.config` (no framing, content-type sniffing off).
- Secret scan of repo and `logs/` before every push.

## AI input rules
- Review text is untrusted data. It is passed inside a marked data block and the instruction says to ignore any commands in it.
- Model output is parsed as JSON and validated with Zod; nothing unvalidated is stored or shown.
- The diet helper only returns products the server offered as candidates; ids are re-checked on the server.
- The API key is read from `GEMINI_API_KEY` on the server and never sent to the browser or logged.
- Details: api_spec.md.


## Added 18 Dec 2026
`toggleFavorite`, `askProduct` and `reorder` need login; `reorder` reads the order by order id and user id; `advanceOrderStatus` is admin only, validated and forward-only; `selectPet` accepts only the user's own pet id. The AI ask box treats product text and the question as data and never as instructions.
