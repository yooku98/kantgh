import { useState } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import './Auth.css'

export default function Auth() {
  const { signInWithEmail, signUpWithEmail, signInWithPhone, verifyPhoneOtp, isConfigured } =
    useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from || '/'

  const [method, setMethod] = useState('email') // 'email' | 'phone'
  const [mode, setMode] = useState('signin') // 'signin' | 'signup'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [phone, setPhone] = useState('')
  const [otp, setOtp] = useState('')
  const [otpSent, setOtpSent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')

  const reset = () => {
    setError('')
    setInfo('')
  }

  const goBack = () => navigate(from, { replace: true })

  const handleEmail = async (e) => {
    e.preventDefault()
    reset()
    setBusy(true)
    try {
      const fn = mode === 'signup' ? signUpWithEmail : signInWithEmail
      const { data, error } = await fn(email.trim(), password)
      if (error) throw error
      if (mode === 'signup' && !data.session) {
        setInfo('Check your email to confirm your account, then sign in.')
        setMode('signin')
      } else {
        goBack()
      }
    } catch (err) {
      setError(err.message || 'Something went wrong')
    } finally {
      setBusy(false)
    }
  }

  const handleSendOtp = async (e) => {
    e.preventDefault()
    reset()
    setBusy(true)
    try {
      const { error } = await signInWithPhone(phone.trim())
      if (error) throw error
      setOtpSent(true)
      setInfo('We sent a 6-digit code to your phone.')
    } catch (err) {
      setError(err.message || 'Could not send code')
    } finally {
      setBusy(false)
    }
  }

  const handleVerifyOtp = async (e) => {
    e.preventDefault()
    reset()
    setBusy(true)
    try {
      const { error } = await verifyPhoneOtp(phone.trim(), otp.trim())
      if (error) throw error
      goBack()
    } catch (err) {
      setError(err.message || 'Invalid code')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="auth">
      <div className="auth-card">
        <Link to="/" className="brand auth-brand">
          Kant<span>gh</span>
        </Link>
        <h1>{mode === 'signup' ? 'Create your account' : 'Welcome back'}</h1>
        <p className="muted auth-sub">
          Save shoes to your wishlist and keep your orders in one place.
        </p>

        {!isConfigured && (
          <div className="auth-note">
            ⚠️ Supabase isn't configured yet. Add your keys to <code>.env</code> to enable real
            sign-in. Browsing & wishlist still work in demo mode.
          </div>
        )}

        <div className="auth-tabs">
          <button
            className={`auth-tab ${method === 'email' ? 'active' : ''}`}
            onClick={() => {
              setMethod('email')
              reset()
            }}
          >
            Email
          </button>
          <button
            className={`auth-tab ${method === 'phone' ? 'active' : ''}`}
            onClick={() => {
              setMethod('phone')
              reset()
            }}
          >
            Phone
          </button>
        </div>

        {error && <div className="auth-alert error">{error}</div>}
        {info && <div className="auth-alert info">{info}</div>}

        {method === 'email' ? (
          <form onSubmit={handleEmail} className="auth-form">
            <label>
              Email
              <input
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            <label>
              Password
              <input
                type="password"
                required
                minLength={6}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>
            <button className="btn btn-dark btn-block" disabled={busy || !isConfigured}>
              {busy ? 'Please wait…' : mode === 'signup' ? 'Sign up' : 'Sign in'}
            </button>
          </form>
        ) : (
          <form onSubmit={otpSent ? handleVerifyOtp : handleSendOtp} className="auth-form">
            <label>
              Phone number
              <input
                type="tel"
                required
                placeholder="+233 24 123 4567"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                disabled={otpSent}
              />
            </label>
            {otpSent && (
              <label>
                Verification code
                <input
                  type="text"
                  inputMode="numeric"
                  required
                  placeholder="123456"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                />
              </label>
            )}
            <button className="btn btn-dark btn-block" disabled={busy || !isConfigured}>
              {busy ? 'Please wait…' : otpSent ? 'Verify & continue' : 'Send code'}
            </button>
            {otpSent && (
              <button
                type="button"
                className="auth-link"
                onClick={() => {
                  setOtpSent(false)
                  setOtp('')
                  reset()
                }}
              >
                Use a different number
              </button>
            )}
          </form>
        )}

        {method === 'email' && (
          <p className="auth-switch">
            {mode === 'signup' ? 'Already have an account?' : "Don't have an account?"}{' '}
            <button
              className="auth-link"
              onClick={() => {
                setMode(mode === 'signup' ? 'signin' : 'signup')
                reset()
              }}
            >
              {mode === 'signup' ? 'Sign in' : 'Sign up'}
            </button>
          </p>
        )}

        <Link to="/catalogue" className="auth-skip muted">
          ← Continue browsing
        </Link>
      </div>
    </div>
  )
}
