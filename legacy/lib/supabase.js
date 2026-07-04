import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// The app degrades gracefully when env vars are missing (e.g. first clone,
// before Supabase is wired up): pages fall back to bundled sample data.
export const isSupabaseConfigured = Boolean(url && anonKey)

if (!isSupabaseConfigured) {
  // eslint-disable-next-line no-console
  console.warn(
    '[Kantgh] Supabase is not configured. Copy .env.example to .env and add ' +
      'VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY. Running with sample data.'
  )
}

export const supabase = isSupabaseConfigured
  ? createClient(url, anonKey)
  : null
