
import { useState } from 'react'
import './AdminLogin.css'

function AdminLogin({ onLogin }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await fetch(
        'http://localhost:8080/api/admin/login',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          credentials: 'include',
          body: JSON.stringify({ email, password })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Login failed')
      }

      onLogin(data.email)

    } catch (err) {
      setError(err.message || 'Unable to connect to server.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="admin-login-page">

      <div className="login-decoration">
        <div className="login-decoration-content">
          <h1>JobConnect</h1>
          <h2>Welcome Back!</h2>
          <p>
            Manage job opportunities, review candidate applications
            and connect talent with the right opportunities.
          </p>
          <div className="login-features">
            <p>✓ Manage candidate applications</p>
            <p>✓ Review uploaded resumes</p>
            <p>✓ Track recruitment activities</p>
          </div>
        </div>
      </div>

      <div className="login-form-area">
        <form className="admin-login-form" onSubmit={handleLogin}>

          <div className="login-icon">🔐</div>

          <h2>Admin Login</h2>
          <p className="login-subtitle">
            Sign in to access your dashboard
          </p>

          {error && (
            <div className="login-error">
              {error}
            </div>
          )}

          <label>Email Address</label>
          <input
            type="email"
            placeholder="Enter admin email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>Password</label>
          <div className="password-field">
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <button
              type="button"
              className="show-password"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>

          <button
            type="submit"
            className="login-submit-button"
            disabled={loading}
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>

          <p className="login-security-note">
            Protected administrator access
          </p>

        </form>
      </div>

    </div>
  )
}

export default AdminLogin
