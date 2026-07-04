# Legacy Supabase code

Parked here during the Neon migration — not imported by the running app, not
maintained, won't run as-is (`@supabase/supabase-js` was uninstalled). Kept
for reference only:

- `supabase/schema.sql` — original schema + **RLS policies**. Useful when
  designing the equivalent access-control checks for the `api/` routes (see
  the comments in `db/schema.js` and `db/migrations/0000_*.sql` for where
  each policy's replacement lives).
- `lib/supabase.js`, `context/AuthContext.jsx`, `context/WishlistContext.jsx`,
  `pages/Auth.jsx`, `pages/Wishlist.jsx`, `components/ProtectedRoute.jsx` —
  the Supabase Auth + wishlist implementation. Reference these once a
  Neon-compatible auth mechanism is chosen; don't wire them back in as-is.
