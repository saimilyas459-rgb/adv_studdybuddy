import { useState } from 'react'
import './Auth.css'

const API_URL = 'http://localhost:5000/api/auth'

function Signup({ onSwitchToLogin, onSignupSuccess }) {
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (password.length < 8) {
      setError('Password must contain at least 8 characters.')
      return
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setLoading(true)
    try {
      const response = await fetch(`${API_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim(),
          email: email.trim().toLowerCase(),
          password
        })
      })

      const data = await response.json().catch(() => ({}))
      if (!response.ok) {
        throw new Error(data.message || data.error || 'Registration failed. Please try again.')
      }

      const token = data.token || data.data?.token
      const user = data.user || data.data?.user

      if (token && user) {
        localStorage.setItem('token', token)
        localStorage.setItem('user', JSON.stringify(user))
      }

      setSuccess(data.message || 'Account created successfully!')
      setFullName('')
      setEmail('')
      setPassword('')
      setConfirmPassword('')

      window.setTimeout(() => onSignupSuccess?.(user || null), 700)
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
        <h3>Create your account</h3>
        <p className="auth-subtitle">Build better study habits and keep all your learning in one place.</p>

        {error && <div className="auth-error" role="alert">{error}</div>}
        {success && <div className="auth-success" role="status">{success}</div>}

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="auth-field">
            <label htmlFor="signup-name">Full name</label>
            <input id="signup-name" type="text" autoComplete="name" placeholder="Your full name" value={fullName} onChange={e => setFullName(e.target.value)} required minLength={2} />
          </div>
          <div className="auth-field">
            <label htmlFor="signup-email">Email address</label>
            <input id="signup-email" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} required />
          </div>
          <div className="auth-field">
            <label htmlFor="signup-password">Password</label>
            <input id="signup-password" type="password" autoComplete="new-password" placeholder="At least 8 characters" value={password} onChange={e => setPassword(e.target.value)} required minLength={8} />
          </div>
          <div className="auth-field">
            <label htmlFor="signup-confirm">Confirm password</label>
            <input id="signup-confirm" type="password" autoComplete="new-password" placeholder="Re-enter your password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} required minLength={8} />
          </div>
          <button className="auth-submit" type="submit" disabled={loading}>{loading ? 'Creating account...' : 'Create Account'}</button>
        </form>

        <p className="auth-switch">Already have an account? <button type="button" onClick={onSwitchToLogin}>Sign in</button></p>
        <div className="auth-footer">Your learning journey starts here</div>
      </section>
    </main>
  )
}

export default Signup
