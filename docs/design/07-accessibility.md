# 07. Accessibility and responsive rules

## Accessibility and responsive rules
- Semantic HTML, visible focus ring (2 px `brand-600`), labelled inputs, alt text on every product image.
- Keyboard: filters, pack selector, stepper and modals fully usable; modals trap focus.
- Breakpoints: base (under 640), `sm` 640, `md` 768, `lg` 1024. Grid: 2 columns base, 3 at `md`, 4 at `lg`.
- Respect reduced motion for skeleton pulse and toasts.

## Mobile notes
- Single column below 640 px; product grid 2 columns; filters in a drawer.
- Sticky "Add to cart" bar on the product page; sticky "Place order" on checkout.
- Tap targets at least 44 px; tables become stacked cards.


## Added 18 Dec 2026
- The pet character is a button with an `aria-label` and works with keyboard focus; with `prefers-reduced-motion` it smiles but does not spin or bob.
- Dark mode keeps text contrast by using tokens, not literal colours.
- Heart buttons use `aria-pressed`; the zoom dialog has `role="dialog"`, a close button and Esc; the timeline uses an ordered list with `aria-current`; the admin chart has a text `aria-label` listing every value.
