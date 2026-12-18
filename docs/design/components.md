# Components

Source: PRD "Usability and design". Visual values come from design_tokens.md.

## Components

| Component | Spec |
| --- | --- |
| Header | Logo, pet links, search, Pets, Cart with count badge, Account menu; sticky |
| Button | Primary (brand), secondary (outline), danger; disabled and loading (spinner, label kept) states |
| Product card | Image in fixed 4:3 box (`object-cover`), name (2 lines max), pet type · category, "from ₹X", stock badge, Good-for tag; whole card is a link |
| Good-for tag | Green pill, paw icon, "Good for Bruno, Milo"; truncates after 2 names with "+1" |
| Stock badge | "In stock" (hidden on cards), "Low stock" (warn, at 5 or fewer), "Out of stock" (danger, card dimmed) |
| Pack-size selector | Segmented buttons showing label and price; selected = brand outline; out-of-stock disabled with strike text |
| Quantity stepper | Minus, number, plus; min 1; max = stock; plus disabled at max |
| Rating | 5 stars, filled by average, count in brackets |
| Review card | Name, stars, date, escaped text |
| "Customers say" box | `brand-50` card, summary, tag chips, small label "AI-generated from customer reviews" in `info-600` |
| Banner | Info (discount, birthday), warning, error; icon plus text |
| Toast | Top right (bottom on mobile), auto-dismiss 4 s, success / error variants, `aria-live="polite"` |
| Form field | Label above, helper text, inline error text in danger, `aria-invalid` |
| Table | Admin only; stacked cards on mobile |
| Skeleton | Grey pulsing blocks matching card shape |
| Empty state | Icon, one line of text, one action button |
| Error state | Message, Retry button |
| Modal / confirm | For delete pet and cancel subscription |

## First-login prompt (decision)
After a successful login or signup, if the user has no pets, show a dismissible banner on Home and the product list: "Add your pet to see which products suit them" with an "Add a pet" button to `/pets`. Signup redirects straight to `/pets` with the form open. Dismissal is remembered for the session only, so the banner returns next login until a pet exists.


## Added 18 Dec 2026
Header with pet switcher chips (`aria-pressed`), Saved and Cart links, theme toggle; `PetMascot` (floating SVG pet, smiles and twirls on hover, tap or focus); `FavoriteButton` (heart, optimistic); `ImageZoom` (hover lens, click to enlarge, Esc closes); "Why this fits" disclosure; "You may also like" row; `AskProduct` box; `OrderTimeline`; `AdvanceStatusButton` (admin); `ReorderButton`; admin 7-day SVG chart.

Pet face avatar (emoji in a green circle) on My pets, Diet plan and Account; checkout steps bar and sticky summary; two-column auth card.
