# Sitemap and URLs

Source: PRD "Pages and routes", E1. Query parameters for the product list are in 02-wireframes-store.md.

## Route map

| Route | Page | Access | If not allowed |
| --- | --- | --- | --- |
| `/` | Home | Public | n/a |
| `/products` | Product list, search, filters, sort | Public | n/a |
| `/products/[id]` | Product page | Public (review form needs login and a past purchase) | n/a |
| `/signup`, `/login` | Account forms | Public; logged-in users redirected to `/` | Redirect to `/` |
| `/pets` | Pet profiles | Logged in | Redirect to `/login` |
| `/pets/[id]/diet` | AI diet helper | Logged in, pet owner only | Not found for non-owner |
| `/cart` | Cart | Logged in | Redirect to `/login` |
| `/checkout` | Address, fake payment | Logged in, cart not empty | Login redirect; empty cart sent to `/cart` |
| `/checkout/success?order=ID` | Success page | Logged in, owner only | Not found |
| `/orders`, `/orders/[id]` | History and detail | Logged in, owner only | Login redirect; not found |
| `/account` | Profile and subscriptions | Logged in | Redirect to `/login` |
| `/admin` | Counts, low-stock list | Admin only | Blocked (not found for non-admin) |
| `/admin/products` | Product table | Admin only | Blocked |
| `/admin/products/new`, `/admin/products/[id]/edit` | Product form with pack sizes | Admin only | Blocked |
| `/admin/orders` | All orders | Admin only | Blocked |

Login redirects keep the destination (`/login?next=/cart`) and return the user there after login.

| `/favorites` | Saved items (Favourites) | Logged-in users | Redirect to `/login?next=/favorites` |
