import { useState } from 'react'
import './Auth.css'

const API_URL = 'http://localhost:5000/api/auth'

function Login({ onSwitchToSignup, onLoginSuccess }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase(), password })
      })

      const data = await response.json().catch(() => ({}))
      if (!response.ok) {
        throw new Error(data.message || data.error || 'Login failed. Please check your details.')
      }

      const token = data.token || data.data?.token
      const user = data.user || data.data?.user

      if (!token || !user) {
        throw new Error('Server response is missing token or user information.')
      }

      localStorage.setItem('token', token)
      localStorage.setItem('user', JSON.stringify(user))
      onLoginSuccess?.(user)
    } catch (err) {
      setError(err.message || 'Unable to connect to the server. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-brand">
          <div className="auth-brand-icon">🎓</div>
          <div><h2>StudyBuddy</h2><p>Learn · Revise · Remember</p></div>
        </div>
        <h3>Welcome back</h3>
        <p className="auth-subtitle">Sign in to continue your learning journey.</p>

        {error && <div className="auth-error" role="alert">{error}</div>}

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="auth-field">
            <label htmlFor="login-email">Email address</label>
            <input id="login-email" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} required />
          </div>
          <div className="auth-field">
            <label htmlFor="login-password">Password</label>
            <input id="login-password" type="password" autoComplete="current-password" placeholder="Enter your password" value={password} onChange={e => setPassword(e.target.value)} required />
          </div>
          <button className="auth-submit" type="submit" disabled={loading}>{loading ? 'Signing in...' : 'Sign In'}</button>
        </form>

        <p className="auth-switch">Don't have an account? <button type="button" onClick={onSwitchToSignup}>Create account</button></p>
        <div className="auth-footer">Secure student workspace · Study smarter every day</div>
      </section>
    </main>
  )
}

export default Login
