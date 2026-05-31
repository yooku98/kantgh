# Kantgh 👟🇬🇭

**Accra's online shoe marketplace.** Think Temu, but starting with shoes only.

Vendors pay a monthly subscription to list shoes; buyers browse and order for free.
Orders hand off to the vendor over **WhatsApp**, and delivery is dispatched via **Yango**.
Zero inventory — the vendor sources the shoe once an order comes in.

- ⚛️ React + Vite frontend
- 🟢 Supabase-ready (Postgres + auth), but **not required to run or deploy**
- ▲ Deploys to Vercel
- 📱 Mobile-first, black & orange brand, FashionNova-style product grid

> **Phase 1 (current): demo mode — no backend, no accounts.** Buyers browse and
> order purely over **WhatsApp**; there's no payment integration and no sign-in.
> Products come from bundled sample data in
> [`src/data/sampleProducts.js`](src/data/sampleProducts.js). The Supabase schema,
> client, and auth/wishlist code are all written and ready to switch on later —
> see [Going live with Supabase](#going-live-with-supabase).

---

## Quick start

```bash
npm install
npm run dev
```

The app runs at http://localhost:5173 — **fully browsable with no setup**.

To put real shoes in front of buyers right now (still no backend), edit
[`src/data/sampleProducts.js`](src/data/sampleProducts.js): set each product's
details and, importantly, the vendor's real `whatsapp_number` (E.164 without `+`,
e.g. `233241234567`) so orders reach the right phone.

---

## Going live with Supabase

When you're ready to manage listings in a database (and add accounts/payments),
flip the app from demo mode to Supabase:

1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor → New query**, paste [`supabase/schema.sql`](supabase/schema.sql),
   and **Run**. This creates the tables, row-level security policies, and demo
   vendors/products.
3. In **Project Settings → API**, copy the **Project URL** and **anon public key**
   into a new `.env` (copy `.env.example`):

   ```env
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-public-key
   ```

   The app auto-detects these and switches off demo mode — products then load
   from Supabase instead of the sample file.
4. **Re-enable accounts & wishlist** (optional): wrap `<App />` with
   `AuthProvider` / `WishlistProvider` in [`src/main.jsx`](src/main.jsx) and add
   back the `/auth` + `/wishlist` routes in [`src/App.jsx`](src/App.jsx). Both
   components are kept in `src/context` and `src/pages`. For phone sign-in, enable
   an SMS provider under **Authentication → Providers → Phone**.

Restart `npm run dev` after editing `.env`.

---

## Data model

| Table        | Purpose                                                                 |
| ------------ | ----------------------------------------------------------------------- |
| `vendors`    | Shops that pay a subscription. `whatsapp_number`, `subscription_tier`, `active`. |
| `products`   | Zero-inventory listings. `brand`, `category`, `price` (GHS), `sizes[]`, `image_url`, `featured`. |
| `orders`     | Created on "Order via WhatsApp". `size`, `status`, optional `buyer_id`. |
| `wishlists`  | Saved items per signed-in user (unique `user_id` + `product_id`).       |

**Row-level security** is enabled on every table:

- Anyone can browse active products from active vendors.
- Anyone (incl. guests) can place an order; buyers and the owning vendor can read it.
- Vendor owners manage only their own vendor record and products.
- Users manage only their own wishlist rows.

---

## How ordering works

1. Buyer opens a product, picks a size, optionally types a delivery area.
2. Tapping **Order via WhatsApp**:
   - records an `orders` row (best-effort, never blocks), then
   - opens `wa.me/<vendor>` with a pre-filled message (shoe, size, price, area).
3. The vendor confirms, sources the shoe, and dispatches via Yango.

See [`src/lib/whatsapp.js`](src/lib/whatsapp.js) for the message template.

---

## Project structure

```
kantgh/
├─ supabase/schema.sql        # Tables, RLS, seed data — run this in Supabase
├─ index.html
├─ vercel.json                # SPA rewrite for client-side routing
└─ src/
   ├─ main.jsx                # App entry (Router → App)
   ├─ App.jsx                 # Routes: Home, Catalogue, ProductDetail
   ├─ index.css               # Brand tokens + shared UI
   ├─ lib/
   │  ├─ supabase.js          # Client (degrades gracefully if unconfigured)
   │  ├─ products.js          # Data access (Supabase or sample fallback)
   │  ├─ whatsapp.js          # Pre-filled order deep link
   │  └─ format.js            # GHS currency
   ├─ context/                # AuthContext, WishlistContext — ready, not wired in Phase 1
   ├─ components/             # Navbar, Footer, ProductCard, ProductGrid, Filters…
   ├─ data/                   # constants.js, sampleProducts.js
   └─ pages/                  # Home, Catalogue, ProductDetail (+ Auth, Wishlist kept for later)
```

---

## Deploy to Vercel

1. Push this repo to GitHub.
2. Import it in Vercel. Framework preset: **Vite** (build `npm run build`, output `dist`).
3. Deploy. No environment variables are needed for the Phase 1 demo. `vercel.json`
   rewrites all routes to `index.html` so deep links work.
4. _(Later)_ When you go live with Supabase, add the two `VITE_SUPABASE_*` variables
   under **Project → Settings → Environment Variables** and redeploy.

---

## Roadmap (post-Phase 1)

- Payment integration (Paystack / Mobile Money)
- Vendor dashboard (manage listings, view orders, update status)
- Yango API integration for automated dispatch
- Real product imagery & vendor uploads via Supabase Storage
- Expand beyond shoes 👜
