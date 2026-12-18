# 05. Wireframes: admin

Admin-only pages. Source: PRD F1 to F8, P3, E1 to E6. Low-fidelity ASCII wireframes: layout and content only, not final styling (see design_tokens.md and components.md).

## Admin
```
/admin           Cards: products, orders, low-stock count; low-stock list
/admin/products  Table: image, name, pet, stage, category, active, [Edit] [Deactivate]; [ + New product ]
/admin/products/new and /edit
  Name · Description · Pet type · Life stage · Category · Image URL · Active
  Pack sizes (rows): Label · Price (Rs) · Stock   [Add pack] [Remove]
  Food prefilled with 1 kg / 3 kg / 10 kg; others one "Default" row
  [Save]
/admin/orders    Table: order no., customer, date, items, total   [Run due renewals] button
```
- Admin form requires pet type and life stage (P1); price entered in rupees, saved as paise.


> Update 18 Dec 2026: the live layout now follows mockup B (`docs/design/mockups/B-pet-first.html`): dark-green top bar with pet switcher, green accents, cart progress bar, order timeline and admin stats. Fields, labels and behaviour in this wireframe are unchanged.
