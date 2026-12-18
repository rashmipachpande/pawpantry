# 6-minute demo script (Sat 19 Dec 2026, 2:00 to 4:00 PM slot)

Open in a private window: https://pawpantry-phi.vercel.app. Logins: shopper `asha@pawpantry.test` / `Shopper@12345` (pets Bruno and Milo; Bruno's birthday is this month), admin `admin@pawpantry.test` / `Admin@12345`.
Have ready: Supabase table editor (tables `pets`, `product_variants`, `orders`, `order_items`, `review_summaries`), GitHub repo, Vercel dashboard (environment variables page), this repo's `CLAUDE.md` and `PLAN.md`.

| Time | Show | Explain behind the screen |
| --- | --- | --- |
| 0:00 to 0:30 | Home page | PawPantry is pet-aware shopping: add a pet, see what fits |
| 0:30 to 1:30 | Sign up a new user (or log in as Asha), add a pet, open Products | Pet row linked to the user. Tag rule: same pet type AND (same life stage OR product is "all"). Life stage is worked out from type and birth date in `src/lib/life-stage.ts`. Show the `pets` row |
| 1:30 to 2:30 | "Adult Dog Chicken & Rice": change pack size, tick "Repeat every month", add to cart | `product_variants` holds price and stock per pack. Add to cart: server checks login, variant, stock, merges the `cart_items` row |
| 2:30 to 3:30 | Cart shows the birthday banner, checkout, "Use my location", place order | One transaction: `orders`, `order_items`, stock drops by 1 (show the stock row before and after). Browser prices are ignored; the larger of 10% birthday and 5% subscription wins |
| 3:30 to 4:30 | Open the product with 2 reviews, write the third review, show "Customers say"; then the diet helper for Bruno | AI is called from the server; key is in an environment variable (show Vercel page, hide values). `review_summaries` row. AI answer is validated; review text is data only |
| 4:30 to 5:30 | Admin: add a product, see it in the store. As Asha, open `/admin` | `users.role` column; the check runs on the server in the admin layout and again in every admin action |
| 5:30 to 6:00 | `CLAUDE.md`, `PLAN.md`, `decisions.md` | One prompt that worked, one that failed (see below). What was my decision and what the AI did |

Note: the "third review" needs the shopper to have bought that product. Place the order for "Adult Dog Chicken & Rice" in the 2:30 step so Asha can then review it; it already has 2 seeded reviews.

## Questions to prepare

- **Tables and links:** users own pets, cart_items, orders, reviews, subscriptions. A product has variants; cart items, order items and subscriptions point at a variant. `review_summaries` is one row per product.
- **Add to cart:** browser sends variant and quantity; server checks login, variant exists and active, stock; merges or inserts the cart row; header count updates.
- **Checkout:** see `docs/design/09-place-order.md`: validate, re-check stock, re-price from the database, insert order and items, guarded stock update, subscription rows, clear cart, commit; any failure rolls back.
- **Secrets:** environment variables only (`DATABASE_URL`, `DIRECT_URL`, `SESSION_SECRET`, `GEMINI_API_KEY`, `GEMINI_MODEL`); `.env` is git-ignored; never in the repo or logs.
- **Wrong use:** empty cart blocked; other user's order id gives not found; non-admin gets 404 on `/admin` and "Not allowed" on the admin actions; logged-out visitor goes to login.
- **My choices vs the AI's:** see `decisions.md` (who decided each item).

## Prompt that worked / prompt that failed (fill in from your own sessions)

- Worked: one feature per prompt with its acceptance criteria and the design docs as context (for example, the place-order transaction).
- Failed or needed a fix: a global loading skeleton made redirects and "not found" return HTTP 200 (caught by the live test run, then removed); a first Gemini model choice was 30 seconds slow and was swapped for a lite model.


## Added for the redesign (18 Dec 2026)
After login: switch pet in the header (banner, "Picked for" row and the floating character change); hover the character (smile and twirl); heart a product and open Saved; on a product page zoom the photo, open "Why this fits", ask a question; in the cart read the discount message; open an order, show the timeline, click Order again; as admin show the stats chart and mark an order packed then shipped; toggle dark mode.
