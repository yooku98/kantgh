# Kantgh 👟🇬🇭

**Accra's online shoe marketplace.** Think Temu, but starting with shoes only.

**Live demo:** not deployed yet. The app is set up for Vercel (`vercel.json` + `api/` functions) and runs on bundled sample data without a database, so it can be deployed with no environment variables.

Vendors pay a monthly subscription to list shoes; buyers browse and order for free.
Orders hand off to the vendor over **WhatsApp**, and delivery is dispatched via **Yango**.
Zero inventory — the vendor sources the shoe once an order comes in.

- ⚛️ React + Vite frontend
- 🟢 Neon Postgres + Drizzle ORM, via Vercel serverless functions in `api/`
- ▲ Deploys to Vercel
- 📱 Mobile-first, black & orange brand, FashionNova-style product grid

> **Phase 1 (current): no accounts yet, cash/MoMo on delivery only.** Buyers
> browse, order over **WhatsApp**, and pay the vendor/rider directly — no
> online payment integration and no sign-in. Products load from Neon when
> `DATABASE_URL` is configured (see [Backend setup](#backend-setup)); without
> it, the app falls back to bundled sample data in
> [`src/data/sampleProducts.js`](src/data/sampleProducts.js) so it's still
> fully browsable with zero setup.
>
> **This is a change from the original Phase 1 design**, which had no backend
> at all. Running the full stack locally now needs a `DATABASE_URL` — see
> below. Accounts/wishlist were Supabase-based and are parked in
> [`legacy/`](legacy/README.md) until a Neon-compatible auth mechanism is chosen.

---

## Quick start (frontend only, sample data)

```bash
npm install
npm run dev
```

The app runs at http://localhost:5173 — browsable with no setup, using
bundled sample products. `/api/*` calls will fail (nothing serves them under
plain `vite dev`) and `src/lib/products.js` silently falls back to sample data.

To put real shoes in front of buyers without a backend, edit
[`src/data/sampleProducts.js`](src/data/sampleProducts.js): set each product's
details and, importantly, the vendor's real `whatsapp_number` (E.164 without `+`,
e.g. `233241234567`) so orders reach the right phone.

---

## Backend setup

The storefront reads from Neon Postgres via Vercel serverless functions
(`api/products.js`, `api/products/[id].js`, `api/vendors/[id].js`,
`api/orders.js`), using [Drizzle ORM](https://orm.drizzle.team) (`db/`).

1. Create a project at [neon.tech](https://neon.tech) and copy its connection
   string (**Neon Console → Project → Connection Details**).
2. Copy `.env.example` to `.env` and set `DATABASE_URL`.
3. Apply the schema and seed demo data:
   ```bash
   npm run db:migrate
   npm run db:seed
   ```
4. Run the full stack locally with the Vercel CLI (serves the Vite frontend
   *and* the `api/` functions together — plain `vite dev` only serves the
   frontend):
   ```bash
   npx vercel dev
   ```
   First run requires a one-time interactive Vercel login/project link.

`db/schema.js` is the source of truth; run `npm run db:generate` after
editing it to produce a new migration in `db/migrations/`, then
`npm run db:migrate` to apply it.

---

## Data model

| Table                  | Purpose                                                                 |
| ---------------------- | ------------------------------------------------------------------------ |
| `users`                | Placeholder identity table (id/email/phone). No auth mechanism yet — see `legacy/`. |
| `vendors`              | Shops that pay a subscription. `whatsapp_number`, `subscription_tier`, `active`. |
| `products`             | Zero-inventory listings. `brand`, `category`, `price` (GHS), `sizes[]`, `image_url`, `featured`. |
| `orders`               | Created on "Order via WhatsApp". `size`, `status`, `payment_method` (`cod_cash`/`cod_momo`/`paystack`), `payment_status`. |
| `wishlists`            | Saved items per signed-in user (unique `user_id` + `product_id`). Dormant — no auth yet. |
| `delivery_confirmation`| One row per order: what the rider/vendor actually collected on handover. |
| `vendor_settlements`   | Weekly per-vendor payout reconciliation (relevant once `cod_momo`/`paystack` route money through the platform). |

Access control (previously Supabase row-level security) now lives in the
`api/` route handlers instead of the database — see the comments in
`db/schema.js` for what each table's old RLS policy is expected to enforce.

---

## Payments

Cash and MoMo on delivery are live today; card payments (Paystack) are
stubbed for later. `lib/payments/`:

- `CODProvider` — `cod_cash` / `cod_momo`. No gateway call; marks the order
  `payment_status: 'pending'` since the buyer pays the vendor/rider directly.
  `delivery_confirmation` records what was actually collected.
- `PaystackProvider` — not implemented yet. Gated behind
  `PAYMENT_PROVIDER_PAYSTACK_ENABLED` (off by default); `api/orders.js`
  rejects `paymentMethod: 'paystack'` with a 400 while the flag is off.

---

## How ordering works

1. Buyer opens a product, picks a size, optionally types a delivery area.
2. Tapping **Order via WhatsApp**:
   - records an `orders` row via `POST /api/orders` (best-effort, never blocks), then
   - opens `wa.me/<vendor>` with a pre-filled message (shoe, size, price, area).
3. The vendor confirms, sources the shoe, and dispatches via Yango.
4. On handover, cash/MoMo collected is recorded in `delivery_confirmation`.

See [`src/lib/whatsapp.js`](src/lib/whatsapp.js) for the message template.

---

## Project structure

```
kantgh/
├─ db/
│  ├─ schema.js               # Drizzle schema — source of truth
│  ├─ migrations/             # Generated by `npm run db:generate`
│  ├─ index.js                # Neon client (drizzle-orm/neon-http)
│  └─ seed.js                 # Demo vendors/products
├─ api/                       # Vercel serverless functions
│  ├─ products.js             # GET /api/products (filters, sort)
│  ├─ products/[id].js        # GET /api/products/:id
│  ├─ vendors/[id].js         # GET /api/vendors/:id
│  └─ orders.js               # POST /api/orders
├─ lib/payments/               # PaymentProvider abstraction (CODProvider, PaystackProvider stub)
├─ legacy/                     # Parked Supabase auth/wishlist code — see legacy/README.md
├─ index.html
├─ vercel.json                # SPA rewrite for client-side routing
└─ src/
   ├─ main.jsx                # App entry (Router → App)
   ├─ App.jsx                 # Routes: Home, Catalogue, ProductDetail
   ├─ index.css               # Brand tokens + shared UI
   ├─ lib/
   │  ├─ products.js          # Calls /api/*, falls back to sample data
   │  ├─ whatsapp.js          # Pre-filled order deep link
   │  └─ format.js            # GHS currency
   ├─ components/             # Navbar, Footer, ProductCard, ProductGrid, Filters…
   ├─ data/                   # constants.js, sampleProducts.js
   └─ pages/                  # Home, Catalogue, ProductDetail
```

---

## Deploy to Vercel

1. Push this repo to GitHub.
2. Import it in Vercel. Framework preset: **Vite** (build `npm run build`, output `dist`).
3. Add environment variables under **Project → Settings → Environment Variables**:
   - `DATABASE_URL` — your Neon connection string. Without it, `api/*` routes
     500 and the frontend falls back to sample data.
   - `PAYMENT_PROVIDER_PAYSTACK_ENABLED` — leave unset/`false` (Paystack isn't implemented yet).
4. Deploy. `vercel.json` rewrites all routes to `index.html` so deep links work.
5. Run `npm run db:migrate` (with `DATABASE_URL` pointed at the same Neon
   project) before the first deploy so the schema exists.

---

## Roadmap (post-Phase 1)

- Neon-compatible auth mechanism, then re-wire accounts/wishlist (see `legacy/`)
- Paystack card payments (`lib/payments/PaystackProvider.js`)
- Vendor dashboard (manage listings, view orders, update status, settlements)
- Yango API integration for automated dispatch
- Real product imagery & vendor uploads
- Expand beyond shoes 👜
