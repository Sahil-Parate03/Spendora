
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import { useTransitionNavigate } from '../components/TransitionProvider'

function Signup() {
  const navigateWithTransition = useTransitionNavigate()

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  async function handleSignup(event) {
    event.preventDefault()

    setError('')
    setSuccess('')

    const formData = new FormData(event.currentTarget)

    const name = formData.get('name')
    const email = formData.get('email')
    const password = formData.get('password')
    const confirmPassword = formData.get('confirmPassword')

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setLoading(true)

    const { data, error: signupError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: name
        }
      }
    })

    setLoading(false)

    if (signupError) {
      setError(signupError.message)
      return
    }

    if (data.session) {
      navigateWithTransition('/onboarding')
    } else {
      setSuccess(
        'Account created! Please verify your email, then log in to continue.'
      )
    }
  }

  return (
    <div className="auth-layout">
      <section className="auth-visual">
        <Link to="/" className="auth-brand">
          ◈ Spendora<span>.</span>
        </Link>

        <div className="visual-content">
          <p className="visual-tag">YOUR PERSONAL FINANCE COMPANION</p>

          <h1>Track. Plan.<br /><span>Grow.</span></h1>

          <p>
            Build smarter money habits and take control
            of your financial future.
          </p>

          <div className="visual-dashboard">
            <span>MONTHLY SPENDING</span>
            <h2>₹24,520</h2>

            <div className="visual-bars">
              <i></i><i></i><i></i><i></i><i></i>
            </div>

            <p>✦ Make every rupee count</p>
          </div>
        </div>

        <div className="visual-footer">
          <span>↗ Track expenses</span>
          <span>◉ Set budgets</span>
          <span>⌁ Build habits</span>
        </div>
      </section>

      <section className="auth-form-section">
        <div className="auth-form-wrap">
          <Link to="/" className="mobile-brand">
            ◈ Spendora.
          </Link>

          <h2>Create your account.</h2>

          <p className="auth-subtitle">
            Start your financial journey with Spendora.
          </p>

          <form onSubmit={handleSignup}>
            <label>Full Name</label>
            <input
              name="name"
              type="text"
              placeholder="Your full name"
              required
            />

            <label>Email Address</label>
            <input
              name="email"
              type="email"
              placeholder="Your email address"
              required
            />

            <label>Password</label>
            <input
              name="password"
              type="password"
              placeholder="Create a password"
              minLength="6"
              required
            />

            <label>Confirm Password</label>
            <input
              name="confirmPassword"
              type="password"
              placeholder="Confirm your password"
              required
            />

            {error && (
              <p className="auth-error">{error}</p>
            )}

            {success && (
              <p className="auth-success">{success}</p>
            )}

            <button
              className="auth-submit"
              type="submit"
              disabled={loading}
            >
              {loading ? 'Creating account...' : 'Create Account →'}
            </button>
          </form>

          <p className="auth-switch">
            Already have an account? <Link to="/login">Login</Link>
          </p>
        </div>
      </section>
    </div>
  )
}

export default Signup
