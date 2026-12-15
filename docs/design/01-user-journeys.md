# 01. User journeys

Step-by-step paths for each kind of user, mapped to PRD feature ids. Wireframes are in 02 to 05; rules in 09-place-order.md and 11-overview.md.

## J1. Visitor browses (F2, F3, F4)
1. Opens `/` and sees the hero, shop-by-pet shortcuts and featured products.
2. Opens `/products`, searches by name, filters by pet type, life stage and category, sorts by price. Filters live in the URL.
3. Opens a product, picks a pack size (price and stock change), reads reviews and "Customers say".
4. Presses Add to cart: sent to `/login?next=...` (visitors have no cart).

## J2. New shopper: sign up, add a pet, see tags (F1, P2, P3)
1. Signs up with name, email and a password of 8 or more characters; role `user`; redirected to `/pets` with the add form open.
2. Adds a pet: name, type, date of birth, optional weight. Life stage is derived.
3. Returns to `/products`: cards and product pages show "Good for [pet name]" where type and life stage match; the "Good for my pets" filter appears.
- Wrong use: duplicate email is rejected; wrong password shows one generic error.

## J3. Shopper buys (F5, F6, F7, P4)
1. On a product page, picks a pack (for example 3 kg), quantity, optionally "Repeat every month and save 5%", presses Add to cart. Server checks login, variant and stock; header count updates; toast shows.
2. Opens `/cart`: changes quantity or removes lines; totals come from the server. Quantity above stock is rejected.
3. Opens `/checkout`: fills name, phone, address, city and a 6-digit pincode (optionally "Use my location"), picks a payment method, presses Pay on the fake screen.
4. Server runs the order transaction: stock drops, order and items are saved with price snapshot, cart is cleared.
5. Success page shows the order number; `/orders` lists it; `/orders/[id]` shows items, pack sizes, prices paid, discounts and address.
- Wrong use: empty cart is blocked; bad pincode is rejected; a changed browser price is ignored; another user's order id shows "not found".

## J4. Birthday month (E4)
1. A pet's birthday month equals the current month (Asia/Kolkata).
2. Cart and checkout show a banner and a 10% discount line automatically; the order records the percentage on each item. Applied once per order.

## J5. Review and AI summary (E2)
1. A buyer opens the product from an order or the product page and posts a 1 to 5 rating and text (one per product; editable).
2. With 3 or more reviews the server asks Gemini for a summary and tags; "Customers say" appears, labelled "AI-generated from customer reviews".
3. A fourth review regenerates it. If the AI fails, the old summary stays.

## J6. Diet helper (E3)
1. From `/pets`, shopper presses Diet plan for one pet.
2. Server sends pet details and a list of in-stock matching products; checks the answer against that list.
3. Page shows product, pack, grams per day and a reason, then "Check with your vet." If the AI is down, a friendly message shows.

## J7. Subscription (E5)
1. Shopper ticks "Repeat every month" on a product and checks out.
2. A subscription row is created (next date one month ahead, 5% off).
3. `/account` lists active subscriptions; Cancel removes one from the active list.
4. Admin presses "Run due renewals" to create renewal orders for the demo.

## J8. Admin (F8, E1)
1. Admin logs in (seeded account) and opens `/admin`: counts and low-stock list.
2. Adds a product with pet type, life stage, category, image URL and pack sizes (price and stock); it appears in the store at once.
3. Edits or deactivates products; views all orders with customer and items.
- Wrong use: a normal user opening `/admin` or calling an admin action is blocked; a logged-out visitor is sent to login.

## Journey to feature map

| Journey | Features |
| --- | --- |
| J1 | F2, F3, F4 |
| J2 | F1, P2, P3 |
| J3 | F5, F6, F7, P4 |
| J4 | E4 |
| J5 | E2 |
| J6 | E3 |
| J7 | E5 |
| J8 | F8, E1 |
| Location button on checkout | E6 (see 03-wireframes-checkout.md) |
