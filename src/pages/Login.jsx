
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import { useTransitionNavigate } from '../components/TransitionProvider'

function Login() {
  const navigateWithTransition = useTransitionNavigate()

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  async function handleLogin(event) {
    event.preventDefault()
    setLoading(true)
    setError('')

    const formData = new FormData(event.currentTarget)

    const { data, error: loginError } =
      await supabase.auth.signInWithPassword({
        email: formData.get('email'),
        password: formData.get('password')
      })

    if (loginError) {
      setError(loginError.message)
      setLoading(false)
      return
    }

    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('onboarding_completed')
      .eq('id', data.user.id)
      .single()

    if (profileError || !profile) {
      console.error('Profile loading error:', profileError)

      setError(
        profileError?.message ||
        'Your profile record was not found.'
      )

      await supabase.auth.signOut()
      setLoading(false)
      return
    }

    setLoading(false)

    if (profile.onboarding_completed) {
      navigateWithTransition('/dashboard')
    } else {
      navigateWithTransition('/onboarding')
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
          <p>Take control of your money with Spendora.</p>

          <div className="visual-dashboard">
            <span>TOTAL BALANCE</span>
            <h2>₹1,24,500</h2>
            <div className="visual-bars">
              <i></i><i></i><i></i><i></i><i></i>
            </div>
            <p>↑ Build better financial habits</p>
          </div>
        </div>

        <div className="visual-footer">
          <span>↗ Track expenses</span>
          <span>◉ Set budgets</span>
          <span>⌁ Achieve goals</span>
        </div>
      </section>

      <section className="auth-form-section">
        <div className="auth-form-wrap">
          <Link to="/" className="mobile-brand">◈ Spendora.</Link>

          <h2>Welcome back.</h2>
          <p className="auth-subtitle">
            Login to your Spendora account.
          </p>

          <form onSubmit={handleLogin}>
            <label>Email Address</label>
            <input
              name="email"
              type="email"
              placeholder="Enter your email"
              required
            />

            <label>Password</label>
            <input
              name="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your password"
              required
            />

            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? 'Hide password' : 'Show password'}
            </button>

            {error && <p className="auth-error">{error}</p>}

            <button
              className="auth-submit"
              type="submit"
              disabled={loading}
            >
              {loading ? 'Logging in...' : 'Login →'}
            </button>
          </form>

          <p className="auth-switch">
            Don't have an account? <Link to="/signup">Sign up</Link>
          </p>
        </div>
      </section>
    </div>
  )
}

export default Login
