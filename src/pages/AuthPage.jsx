
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import './AuthPage.css'

export default function AuthPage() {
  const navigate = useNavigate()

  const [mode, setMode] = useState('signup')
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const redirectTo = `${window.location.origin}/auth/callback`

  const handleEmailSubmit = async (e) => {
    e.preventDefault()

    setError('')
    setMessage('')

    if (!email.trim() || !password) {
      setError('Please enter your email and password.')
      return
    }

    if (mode === 'signup' && !username.trim()) {
      setError('Please choose a username.')
      return
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }

    setLoading('email')

    try {
      if (mode === 'signup') {
        const { data, error: signUpError } =
          await supabase.auth.signUp({
            email: email.trim(),
            password,
            options: {
              data: {
                username: username.trim(),
              },
              emailRedirectTo: redirectTo,
            },
          })

        if (signUpError) throw signUpError

        if (data.session) {
          navigate('/profile', { replace: true })
        } else {
          setMessage(
            'Account created! Please check your email to confirm your account.'
          )
        }
      } else {
        const { data, error: loginError } =
          await supabase.auth.signInWithPassword({
            email: email.trim(),
            password,
          })

        if (loginError) throw loginError

        if (!data.session) {
          throw new Error('Login succeeded but no session was created.')
        }

        navigate('/', { replace: true })
      }
    } catch (err) {
      console.error('Email authentication error:', err)
      setError(err.message || 'Something went wrong.')
    } finally {
      setLoading('')
    }
  }

  const continueWithGoogle = async () => {
    setLoading('google')
    setError('')
    setMessage('')

    try {
      const { data, error: sessionError } =
        await supabase.auth.getSession()

      if (sessionError) throw sessionError

      const session = data.session

      if (session?.user?.is_anonymous) {
        const { data: linkData, error: linkError } =
          await supabase.auth.linkIdentity({
            provider: 'google',
            options: { redirectTo },
          })

        if (linkError) throw linkError

        if (!linkData?.url) {
          throw new Error('Google authorization URL was not returned.')
        }

        window.location.assign(linkData.url)
        return
      }

      const { error: googleError } =
        await supabase.auth.signInWithOAuth({
          provider: 'google',
          options: { redirectTo },
        })

      if (googleError) throw googleError
    } catch (err) {
      console.error('Google authentication error:', err)
      setError(err.message || 'Google sign-in failed.')
      setLoading('')
    }
  }

  const continueAsGuest = async () => {
    setLoading('guest')
    setError('')
    setMessage('')

    try {
      // First check whether a session already exists.
      const { data: currentData, error: sessionError } =
        await supabase.auth.getSession()

      if (sessionError) throw sessionError

      let session = currentData.session

      // Create a guest session only when there is no active session.
      if (!session?.user) {
        const { data, error: guestError } =
          await supabase.auth.signInAnonymously()

        if (guestError) throw guestError

        session = data.session
      }

      if (!session?.user) {
        throw new Error(
          'Guest account was created, but no active session was returned.'
        )
      }

      // Confirm that the session can be read back.
      const { data: verifiedData, error: verifyError } =
        await supabase.auth.getSession()

      if (verifyError) throw verifyError

      if (!verifiedData.session?.user) {
        throw new Error(
          'Guest session could not be restored. Please try again.'
        )
      }

      navigate('/', { replace: true })
    } catch (err) {
      console.error('Guest authentication error:', err)
      setError(err.message || 'Could not continue as guest.')
    } finally {
      setLoading('')
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-background-shape shape-one" />
      <div className="auth-background-shape shape-two" />

      <section className="auth-card">
        <div className="auth-brand">
          <div className="auth-logo">B</div>
          <span>BAYYAN</span>
        </div>

        <div className="auth-heading">
          <div className="auth-emoji">
            {mode === 'signup' ? '🚀' : '👋'}
          </div>

          <h1>
            {mode === 'signup'
              ? 'Start your journey'
              : 'Welcome back'}
          </h1>

          <p>
            {mode === 'signup'
              ? 'Create your account and start learning languages.'
              : 'Sign in and continue where you left off.'}
          </p>
        </div>

        <div className="auth-tabs">
          <button
            type="button"
            className={mode === 'signup' ? 'active' : ''}
            onClick={() => {
              setMode('signup')
              setError('')
              setMessage('')
            }}
          >
            Create account
          </button>

          <button
            type="button"
            className={mode === 'login' ? 'active' : ''}
            onClick={() => {
              setMode('login')
              setError('')
              setMessage('')
            }}
          >
            Sign in
          </button>
        </div>

        <form onSubmit={handleEmailSubmit} className="auth-form">
          {mode === 'signup' && (
            <div className="auth-field">
              <label htmlFor="username">Username</label>

              <div className="auth-input-wrapper">
                <span>👤</span>

                <input
                  id="username"
                  type="text"
                  placeholder="Choose your username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoComplete="username"
                  maxLength={30}
                  required
                />
              </div>
            </div>
          )}

          <div className="auth-field">
            <label htmlFor="email">Email address</label>

            <div className="auth-input-wrapper">
              <span>✉️</span>

              <input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>
          </div>

          <div className="auth-field">
            <label htmlFor="password">Password</label>

            <div className="auth-input-wrapper">
              <span>🔒</span>

              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="At least 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={
                  mode === 'signup'
                    ? 'new-password'
                    : 'current-password'
                }
                minLength={6}
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label="Toggle password visibility"
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="auth-primary-button"
            disabled={!!loading}
          >
            {loading === 'email'
              ? 'Please wait...'
              : mode === 'signup'
                ? 'Create my account →'
                : 'Sign in →'}
          </button>
        </form>

        {error && (
          <div className="auth-alert auth-alert-error">
            {error}
          </div>
        )}

        {message && (
          <div className="auth-alert auth-alert-success">
            {message}
          </div>
        )}

        <div className="auth-divider">
          <span>OR CONTINUE WITH</span>
        </div>

        <button
          type="button"
          className="auth-google-button"
          onClick={continueWithGoogle}
          disabled={!!loading}
        >
          <span className="google-letter">G</span>
          Continue with Google
        </button>

        <button
          type="button"
          className="auth-guest-button"
          onClick={continueAsGuest}
          disabled={!!loading}
        >
          {loading === 'guest'
            ? 'Creating guest account...'
            : 'Continue as Guest'}
        </button>

        <p className="auth-footer">
          By continuing, you agree to make your learning
          journey better with BAYYAN.
        </p>
      </section>

      <div className="auth-bottom-text">
        Learn a language. Open a world.
      </div>
    </main>
  )
}
