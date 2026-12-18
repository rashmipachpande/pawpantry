# Design tokens

One palette, one font set, equal-size product images. Values are proposals; change any before building. The same values live in design-tokens.css.

## Brand feel
Warm, friendly and clean: a pantry for pets. Rounded corners, generous spacing, clear price and stock.

## Colour tokens (Tailwind theme)

| Token | Hex | Use |
| --- | --- | --- |
| `brand-600` | `#C2410C` | Primary buttons, links, active filters (warm orange) |
| `brand-700` | `#9A3412` | Button hover |
| `brand-50` | `#FFF7ED` | Soft backgrounds, hero, banners |
| `ink-900` | `#1C1917` | Body text |
| `ink-600` | `#57534E` | Secondary text |
| `line-200` | `#E7E5E4` | Borders, dividers |
| `surface` | `#FFFFFF` | Cards |
| `page` | `#FAFAF9` | Page background |
| `good-600` | `#15803D` | "Good for" tag, success, in stock |
| `good-50` | `#F0FDF4` | Tag background |
| `warn-600` | `#B45309` | Low stock |
| `danger-600` | `#B91C1C` | Errors, out of stock, destructive buttons |
| `info-600` | `#1D4ED8` | Discount banners, AI label |

Contrast: text on `brand-600` is white (at least 4.5:1); status colours are never the only signal (always paired with text or an icon).

## Typography
- Font: Inter (via `next/font`), fallback system sans.
- Scale: 12 / 14 / 16 (base) / 20 / 24 / 32 / 40 px.
- Weights: 400 body, 500 labels, 700 headings and prices.
- Prices: ₹ with Indian digit grouping (`₹1,20,000` style via `Intl.NumberFormat('en-IN')`), bold.

## Spacing, shape, depth
- Spacing scale: 4 px base (4, 8, 12, 16, 24, 32, 48).
- Radius: 8 px controls, 12 px cards, full for pills.
- Shadow: one soft card shadow; hover raises slightly.
- Container: max width 1200 px, 16 px side padding on mobile, 24 px on desktop.

## Tailwind mapping
Colours above go into `tailwind.config` under `theme.extend.colors`; font via CSS variable `--font-inter`; radius and shadow as named utilities. shadcn/ui components (button, input, dialog, toast) may be used and re-themed with these tokens.


## Update 18 Dec 2026: Pet-First (mockup B) green theme
The live tokens in `src/app/globals.css` now use green: `brand-600 #15803D`, `brand-700 #14532D`, `brand-100 #D1E7D8`, `brand-50 #ECF7EF`, `ink-900 #14291C`, `ink-600 #4B5F52`, `line-200 #D1E7D8`, `page #F3F8F4`, `topbar #14532D`, `good-50 #DCFCE7`. `surface` replaces literal white. Dark mode: `html[data-theme="dark"]` overrides the same tokens (toggle in the header, saved in `localStorage`). The orange table above is the earlier proposal.
