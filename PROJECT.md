# ALKEN Tech Services

ALKEN Tech Services is a client-side storefront for buying PC hardware and peripherals and booking device repairs. It targets builders and everyday tech customers with Bangladesh-oriented checkout (৳ pricing, local delivery/pickup, Cash on Delivery, bKash, and Nagad).

## Stack

- **React 19** + **Vite 8**
- **Tailwind CSS 4** (with a small set of remaining scoped/global styles)
- Hash-based routing in `src/App.jsx` (no React Router)
- **Hugeicons** via a shared `AnimatedIcon` wrapper
- Framer Motion / GSAP for motion; Three.js available for teardown visuals
- No backend — demo products, auth, cart, wishlist, and orders live in seeded JS modules and **localStorage**

## What the app covers

| Area | Purpose |
|------|---------|
| **Home** | Hero, product rails, repair promo, contact channels |
| **Shop / PDP** | Catalog filters, product detail, add to cart or wishlist |
| **Cart & wishlist** | Drawer cart, wishlist dropdown and page |
| **Checkout & tracking** | Multi-step checkout, payment instructions, order confirmation, track order |
| **Repair** | Service catalog + estimator, book-a-repair flow with shared selection state |
| **About / Contact** | Brand story and contact form / channels |
| **Account** | Sign-in, profile, and order history (demo auth) |
| **Admin** | Inventory and order management for admin users |

## Data

Domain state lives under `src/lib/` (`database`, `cart`, `auth`, `repair-db`, `format`) plus `src/wishlist.js`. Seeded catalogs ship with the app; user actions persist in the browser only.

## Design

Dark porcelain / charcoal surfaces with a teal accent, site-wide Hugeicons, and an interactive ASCII hero on the landing page. Currency displays as Bangladeshi Taka (`N ৳`).

For local setup and folder layout, see [README.md](README.md).
