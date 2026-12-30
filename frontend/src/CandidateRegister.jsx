
import { useState } from 'react'
import './CandidateRegister.css'

function CandidateRegister({ onBack, onLogin }) {

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: ''
  })

  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage('')

    if (form.password !== form.confirmPassword) {
      setMessage('Passwords do not match.')
      return
    }

    if (form.password.length < 6) {
      setMessage('Password must contain at least 6 characters.')
      return
    }

    try {
      setLoading(true)

      const response = await fetch(
        'http://localhost:8080/api/candidates/register',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          credentials: 'include',
          body: JSON.stringify({
            fullName: form.fullName,
            email: form.email,
            password: form.password
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Registration failed.')
      }

      alert('Registration successful! Please login.')

      setForm({
        fullName: '',
        email: '',
        password: '',
        confirmPassword: ''
      })

      onLogin()

    } catch (error) {
      setMessage(error.message || 'Unable to register. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="candidate-register-page">

      <div className="candidate-register-card">

        <h1>Create Candidate Account</h1>
        <p>Register with JobConnect to apply for jobs.</p>

        <form onSubmit={handleSubmit}>

          <label>Full Name</label>
          <input
            type="text"
            name="fullName"
            value={form.fullName}
            onChange={handleChange}
            placeholder="Enter your full name"
            required
          />

          <label>Email Address</label>
          <input
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="Enter your email"
            required
          />

          <label>Password</label>
          <input
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Create password"
            required
          />

          <label>Confirm Password</label>
          <input
            type="password"
            name="confirmPassword"
            value={form.confirmPassword}
            onChange={handleChange}
            placeholder="Confirm password"
            required
          />

          {message && (
            <p className="candidate-register-message">
              {message}
            </p>
          )}

          <button type="submit" disabled={loading}>
            {loading ? 'Registering...' : 'Create Account'}
          </button>

        </form>

        <p>
          Already have an account?{' '}
          <button type="button" onClick={onLogin}>
            Login
          </button>
        </p>

        <button
          type="button"
          className="candidate-register-back"
          onClick={onBack}
        >
          Back to Home
        </button>

      </div>
    </div>
  )
}

export default CandidateRegister
