# 02. Wireframes: store

Public browsing pages. Source: PRD F1 to F8, P3, E1 to E6. Low-fidelity ASCII wireframes: layout and content only, not final styling (see design_tokens.md and components.md).

## Shared layout

```
+----------------------------------------------------------------------+
| [Logo PawPantry]  Dogs Cats Birds Fish    [ search... ]   Pets  Cart(2) Account |
+----------------------------------------------------------------------+
|  (toast area, top right)                                              |
|                         page content                                  |
+----------------------------------------------------------------------+
| About · Out-of-scope note · © PawPantry (demo store, payments fake)   |
+----------------------------------------------------------------------+
```

- Logged out: right side shows "Log in" and "Sign up"; cart icon is hidden.
- Admin: an extra "Admin" link.
- Mobile: logo, search icon, cart count and a menu button; links move into the menu.

## Home `/`
```
+--------------------------------------------------------------+
| HERO: "Food and toys that suit your pet"      [Shop now]     |
| Pet-aware shopping: add your pet, see what fits.             |
+--------------------------------------------------------------+
| Shop by pet:  [ Dog ] [ Cat ] [ Bird ] [ Fish ]              |
+--------------------------------------------------------------+
| Featured products                                            |
| [card] [card] [card] [card]                                  |
+--------------------------------------------------------------+
| (logged in, no pets) Banner: "Add your pet to see Good for"  |
+--------------------------------------------------------------+
```

## Product list `/products`
```
+---------------+----------------------------------------------+
| FILTERS       | [ search by name ]   Sort: [Price low-high v] |
| Pet type      | 24 products                                   |
|  o Dog o Cat  | +----------+ +----------+ +----------+       |
|  o Bird o Fish| | image    | | image    | | image    |       |
| Life stage    | | Name     | | Name     | | Name     |       |
|  o Young      | | Dog·Food | | ...      | |          |       |
|  o Adult      | | from Rs X| | from Rs X| | from Rs X|       |
|  o Senior     | | Good for | | Low stock| | Out of   |       |
| Category      | | Bruno    | |          | | stock    |       |
|  o Food ...   | +----------+ +----------+ +----------+       |
| [x] Good for  | [ Previous ]  page 1 of 2  [ Next ]          |
|     my pets   |                                               |
| [Clear all]   |                                               |
+---------------+----------------------------------------------+
```
- All filters, search and sort live in the URL query (`?pet=cat&stage=senior&category=food&q=&sort=price_asc&mine=1`).
- Empty result: "No products match. Try fewer filters." with a Clear all button.
- Loading: skeleton cards. Error: message with Retry.
- "Good for my pets" is shown only when logged in; with no pets it links to `/pets`.
- Mobile: filters collapse into a "Filters" button opening a drawer; cards in 2 columns.

## Product page `/products/[id]`
```
+------------------------------+-------------------------------+
| [ large image ]              | Name                          |
|                              | Dog · Adult · Food            |
|                              | * 4.3 (12 reviews)            |
|                              | Good for Bruno                |
|                              | Pack: (1 kg) (3 kg) (10 kg)   |
|                              | Rs 1,200       In stock (14)  |
|                              | Qty [ - 1 + ]                 |
|                              | [ ] Repeat every month, save 5%|
|                              | [ Add to cart ]               |
+------------------------------+-------------------------------+
| Description                                                   |
+---------------------------------------------------------------+
| Customers say (AI-generated from customer reviews)            |
|  2-3 sentence summary        [Taste: pets love it] [tag] ...  |
+---------------------------------------------------------------+
| Reviews                                                       |
|  Write a review (buyers only): stars [*****]  [text]  [Save]  |
|  * Asha - "..." ...                                           |
+---------------------------------------------------------------+
```
- Changing the pack updates price and stock text; an out-of-stock pack is disabled and labelled.
- Quantity cannot go above stock. "Low stock" badge at 5 or fewer.
- Logged-out visitor clicking Add to cart is sent to login, then back.
- Review box states: logged out ("Log in to review"), not a buyer ("Buy this product to review"), buyer (form; pre-filled if they already reviewed).
- "Customers say" appears only with 3 or more reviews.
- Non-food products show a single "Default" pack, so no selector is drawn.


> Update 18 Dec 2026: the live layout now follows mockup B (`docs/design/mockups/B-pet-first.html`): dark-green top bar with pet switcher, green accents, cart progress bar, order timeline and admin stats. Fields, labels and behaviour in this wireframe are unchanged.
