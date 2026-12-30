
import { useState } from 'react';
import './CandidateLogin.css';

function CandidateLogin({ onBack, onRegister, onLoginSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        'http://localhost:8080/api/candidates/login',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          credentials: 'include',
          body: JSON.stringify({
            email: email.trim(),
            password: password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Invalid email or password.');
      }

      onLoginSuccess(data.email || email.trim());

    } catch (err) {
      setError(err.message || 'Unable to login. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="candidate-login-page">

      <div className="candidate-login-wrapper">

        {/* LEFT SIDE */}
        <div className="candidate-login-banner">

          <button
            className="candidate-back-button"
            onClick={onBack}
            type="button"
          >
            ← Back to Home
          </button>

          <div className="login-banner-content">

            <div className="login-brand">
              <span className="login-brand-icon">J</span>
              <span>JobConnect</span>
            </div>

            <h1>
              Your next
              <br />
              opportunity
              <br />
              <span>starts here.</span>
            </h1>

            <p>
              Discover exciting career opportunities, connect with
              leading companies and take the next step in your career.
            </p>

            <div className="login-benefits">
              <div>
                <span>✓</span>
                Find opportunities matching your skills
              </div>

              <div>
                <span>✓</span>
                Apply for jobs easily
              </div>

              <div>
                <span>✓</span>
                Track your applications
              </div>
            </div>

          </div>

          <div className="login-banner-footer">
            Build your career. Create your future.
          </div>

        </div>

        {/* RIGHT SIDE */}
        <div className="candidate-login-form-side">

          <div className="candidate-login-card">

            <div className="login-mobile-brand">
              <span className="login-brand-icon">J</span>
              <span>JobConnect</span>
            </div>

            <div className="login-heading">
              <span className="login-eyebrow">WELCOME BACK</span>

              <h2>Sign in to your account</h2>

              <p>
                Enter your details to access your candidate dashboard.
              </p>
            </div>

            <form onSubmit={handleLogin}>

              <div className="login-input-group">
                <label htmlFor="candidate-email">
                  Email address
                </label>

                <div className="login-input-box">
                  <span className="login-input-icon">✉</span>

                  <input
                    id="candidate-email"
                    type="email"
                    placeholder="Enter your email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    required
                  />
                </div>
              </div>

              <div className="login-input-group">
                <label htmlFor="candidate-password">
                  Password
                </label>

                <div className="login-input-box">
                  <span className="login-input-icon">🔒</span>

                  <input
                    id="candidate-password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    required
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </div>

              {error && (
                <div className="candidate-login-error">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="candidate-login-submit"
                disabled={loading}
              >
                {loading ? 'Signing in...' : 'Sign In'}
                {!loading && <span> →</span>}
              </button>

            </form>

            <div className="login-register-link">
              <p>
                Don't have an account?
                <button type="button" onClick={onRegister}>
                  Create Account
                </button>
              </p>
            </div>

            <div className="login-security-note">
              <span>🔐</span>
              Your information is protected and secure.
            </div>

          </div>

        </div>

      </div>

    </div>
  );
}

export default CandidateLogin;
