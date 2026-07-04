import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { supabase, isSupabaseConfigured } from '../lib/supabase'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false)
      return
    }

    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null)
      setLoading(false)
    })

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })

    return () => sub.subscription.unsubscribe()
  }, [])

  const value = useMemo(
    () => ({
      user,
      loading,
      isConfigured: isSupabaseConfigured,

      signUpWithEmail: (email, password) =>
        supabase.auth.signUp({ email, password }),

      signInWithEmail: (email, password) =>
        supabase.auth.signInWithPassword({ email, password }),

      // Phone OTP — Supabase sends an SMS code (requires an SMS provider).
      signInWithPhone: (phone) => supabase.auth.signInWithOtp({ phone }),
      verifyPhoneOtp: (phone, token) =>
        supabase.auth.verifyOtp({ phone, token, type: 'sms' }),

      signOut: () => supabase.auth.signOut(),
    }),
    [user, loading]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within <AuthProvider>')
  return ctx
}
