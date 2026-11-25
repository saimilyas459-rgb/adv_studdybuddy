
import { useState } from 'react'
import { supabase } from './supabase'
import './Auth.css'

function Login({ onSwitchToSignup, onLoginSuccess }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [resetLoading, setResetLoading] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    setMessage('')

    if (!email.trim() || !password) {
      setError('Please enter your email and password.')
      return
    }

    setLoading(true)

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password
      })

      if (error) throw error

      onLoginSuccess?.()
    } catch (error) {
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleForgotPassword = async () => {
    setError('')
    setMessage('')

    if (!email.trim()) {
      setError('Please enter your email address first.')
      return
    }

    setResetLoading(true)

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(
        email.trim(),
        {
          redirectTo: `${window.location.origin}/`
        }
      )

      if (error) throw error

      setMessage(
        'Password reset email sent! Please check your Gmail inbox.'
      )
    } catch (error) {
      setError(error.message)
    } finally {
      setResetLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">🎓</div>

        <h1>Welcome Back!</h1>

        <p className="auth-subtitle">
          Login to continue your learning journey.
        </p>

        <form onSubmit={handleLogin}>
          <label>Email Address</label>

          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>Password</label>

          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <div style={{ textAlign: 'right', margin: '10px 0 18px' }}>
            <button
              type="button"
              onClick={handleForgotPassword}
              disabled={resetLoading}
              style={{
                background: 'none',
                border: 'none',
                color: '#6554d9',
                cursor: 'pointer',
                fontWeight: '600',
                padding: 0
              }}
            >
              {resetLoading ? 'Sending...' : 'Forgot Password?'}
            </button>
          </div>

          {error && (
            <p className="auth-error">{error}</p>
          )}

          {message && (
            <p style={{ color: 'green', margin: '12px 0' }}>
              {message}
            </p>
          )}

          <button type="submit" disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <p className="auth-switch">
          Don't have an account?{' '}
          <span onClick={onSwitchToSignup}>
            Create Account
          </span>
        </p>
      </div>
    </div>
  )
}

export default Login
