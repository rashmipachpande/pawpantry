# 06. UI states

Source: PRD "Usability and design". Every list and form needs loading, empty and error states.

## Cross-page states (required by PRD)

| State | Where | Behaviour |
| --- | --- | --- |
| Loading | lists, AI calls | skeleton or spinner text |
| Empty | list, cart, pets, orders, subscriptions | friendly message plus next action |
| Error | every form and list | inline message; toast for action failures |
| Not found | bad ids, non-owner orders | one generic page |
| Blocked | non-admin on `/admin` | not found or "not allowed" page, no admin data leaked |

## Required states checklist (every list and form)

| Surface | Loading | Empty | Error |
| --- | --- | --- | --- |
| Product list | skeleton cards | "No products match" + Clear all | message + Retry |
| Cart | skeleton rows | "Your cart is empty" + Shop | message + Retry |
| Orders | skeleton rows | "No orders yet" | message + Retry |
| Pets | skeleton rows | "Add your first pet" | message + Retry |
| Reviews | skeleton | "No reviews yet" | message |
| Diet helper | "Preparing a plan..." | n/a | friendly fallback |
| Forms | button loading | n/a | inline field errors + toast |

## Toasts
Toast on add to cart, order placed and errors. Top right on desktop, bottom on mobile; auto-dismiss after 4 seconds; `aria-live="polite"`.


## Added 18 Dec 2026
Favourites: empty ("Nothing saved yet"), saving (optimistic heart, rolled back with an error toast), logged out (sent to login). Ask box: loading ("Thinking..."), error and AI-down fallback message. Order again: success toast with skipped packs listed, or error. Admin status button: saving, error, "Shipped ✓" when finished.
