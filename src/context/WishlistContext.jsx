import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { supabase, isSupabaseConfigured } from '../lib/supabase'
import { useAuth } from './AuthContext'

const WishlistContext = createContext(null)

// Holds the set of wished product ids for the signed-in user.
// When Supabase isn't configured, it persists to localStorage so the
// feature is still demoable.
export function WishlistProvider({ children }) {
  const { user } = useAuth()
  const [ids, setIds] = useState(() => new Set())
  const [loading, setLoading] = useState(false)

  const localKey = 'kantgh:wishlist'

  // Load on auth change.
  useEffect(() => {
    let cancelled = false

    async function load() {
      if (!isSupabaseConfigured) {
        try {
          const saved = JSON.parse(localStorage.getItem(localKey) || '[]')
          setIds(new Set(saved))
        } catch {
          setIds(new Set())
        }
        return
      }
      if (!user) {
        setIds(new Set())
        return
      }
      setLoading(true)
      const { data, error } = await supabase
        .from('wishlists')
        .select('product_id')
        .eq('user_id', user.id)
      if (!cancelled) {
        if (!error) setIds(new Set((data || []).map((r) => r.product_id)))
        setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [user])

  const persistLocal = useCallback((next) => {
    localStorage.setItem(localKey, JSON.stringify([...next]))
  }, [])

  const has = useCallback((productId) => ids.has(productId), [ids])

  const toggle = useCallback(
    async (productId) => {
      const next = new Set(ids)
      const adding = !next.has(productId)
      if (adding) next.add(productId)
      else next.delete(productId)
      setIds(next) // optimistic

      if (!isSupabaseConfigured) {
        persistLocal(next)
        return { ok: true }
      }
      if (!user) {
        // Caller should redirect to /auth.
        setIds(ids) // revert
        return { ok: false, reason: 'auth' }
      }

      const res = adding
        ? await supabase.from('wishlists').insert({ user_id: user.id, product_id: productId })
        : await supabase
            .from('wishlists')
            .delete()
            .eq('user_id', user.id)
            .eq('product_id', productId)

      if (res.error) {
        setIds(ids) // revert on failure
        return { ok: false, reason: res.error.message }
      }
      return { ok: true }
    },
    [ids, user, persistLocal]
  )

  const value = useMemo(
    () => ({ ids, count: ids.size, loading, has, toggle }),
    [ids, loading, has, toggle]
  )

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>
}

export function useWishlist() {
  const ctx = useContext(WishlistContext)
  if (!ctx) throw new Error('useWishlist must be used within <WishlistProvider>')
  return ctx
}
